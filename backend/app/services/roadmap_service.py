"""Roadmap modules (Phases 2-5) - calculs purs, sans DB.

Toutes les fonctions ici sont volontaires pures (dict/list en entree,
dict/list en sortie) afin d'etre testables sans base de donnees et
reutilisables par les endpoints de roadmap_modules.py.

Limites assumees (volontaires, pas de migration / dependance externe):
- FEC genere a partir des Transaction (double ligne reconstruite:
  compte bancaire vs contrepartie categorie), pas d'un grand livre en
  partie double natif (TransactionEntry n'a pas de lignes debit/credit).
- TVA deduite des factures: le modele Invoice stocke un tax_amount
  global (pas de ventilation par ligne) -> taux infere, rapproche du
  taux officiel le plus proche.
- TVA deductible estimee depuis les transactions depense (montants
  supposes TTC), faute de champ TVA sur Transaction.
- Budgets: aucun modele Budget n'existe -> comparaison calculee a la
  volee, budgets fournis par l'appelant, rien n'est persiste.
- Catalogue produits: aucun modele Product -> extraction distincte
  depuis les lignes de devis (QuoteItem). Les factures n'ont pas de
  lignes dans le schema actuel.
- Categorisation: regles par mots-cles FR (alternative A roadmap),
  pas de ML.
"""

from __future__ import annotations

import re
import unicodedata
from datetime import date, timedelta
from decimal import Decimal, InvalidOperation

D = Decimal


def dec(value, default="0") -> Decimal:
    try:
        if value is None:
            return D(default)
        return D(str(value))
    except (InvalidOperation, ValueError, TypeError):
        return D(default)


def _money(value) -> float:
    return float(dec(value).quantize(D("0.01")))


def _strip_accents(text: str) -> str:
    return "".join(
        c for c in unicodedata.normalize("NFD", text or "") if unicodedata.category(c) != "Mn"
    )


# ---------------------------------------------------------------- TVA (4.1)

TVA_RATES_FR = [
    {"code": "20", "label": "Taux normal", "rate": 20.0,
     "description": "Taux normal (majorite des biens et services)"},
    {"code": "10", "label": "Taux intermediaire", "rate": 10.0,
     "description": "Transport, restauration sur place consommee, travaux sur logement ancien..."},
    {"code": "5.5", "label": "Taux reduit", "rate": 5.5,
     "description": "Produits alimentaires, gaz, electricite usage domestique, livres..."},
    {"code": "2.1", "label": "Taux super-reduit", "rate": 2.1,
     "description": "Services de presse, medicaments rembourses, spectacles..."},
    {"code": "EXONERE", "label": "Exonere / hors champ", "rate": 0.0,
     "description": "Operations exonerees (sante, enseignement, assurance...) ou hors champ"},
]

OFFICIAL_RATES = [r["rate"] for r in TVA_RATES_FR]


def nearest_vat_rate(tax_amount, base_ht) -> float:
    """Infere le taux TVA applicable depuis tax_amount/base_ht.

    Rapproche au taux officiel FR le plus proche (Invoice ne ventile
    pas la TVA par ligne). Base nulle -> 0.0.
    """
    base = dec(base_ht)
    tax = dec(tax_amount)
    if base == 0:
        return 0.0
    # abs(): un avoir (base et TVA negatives) garde son taux d'origine.
    implied = float((abs(tax) / abs(base)) * D("100"))
    return min(OFFICIAL_RATES, key=lambda r: abs(r - implied))


def compute_ca3(invoices, deductible_tva, periode=""):
    """CA3 simplifiee a partir d'une liste de factures (dicts).

    Chaque facture dict: {subtotal, tax_amount}. Les avoirs
    (montants negatifs) viennent en deduction de la TVA collectee.
    deductible_tva: Decimal estime ailleurs (transactions depense).
    """
    par_taux = {}
    for inv in invoices or []:
        base = dec(inv.get("subtotal"))
        tax = dec(inv.get("tax_amount"))
        taux = nearest_vat_rate(tax, abs(base)) if base != 0 else 0.0
        code = str(int(taux)) if taux == int(taux) else str(taux)
        if taux == 0.0:
            code = "EXONERE"
        bucket = par_taux.setdefault(code, {"taux": taux, "base_ht": D("0"), "tva_collectee": D("0"), "nb_factures": 0})
        bucket["base_ht"] += base
        bucket["tva_collectee"] += tax
        bucket["nb_factures"] += 1

    lignes = []
    total_base = D("0")
    total_collectee = D("0")
    for code in sorted(par_taux, key=lambda c: par_taux[c]["taux"]):
        b = par_taux[code]
        total_base += b["base_ht"]
        total_collectee += b["tva_collectee"]
        lignes.append({
            "code": code,
            "taux": b["taux"],
            "base_ht": _money(b["base_ht"]),
            "tva_collectee": _money(b["tva_collectee"]),
            "nb_factures": b["nb_factures"],
        })

    deductible = dec(deductible_tva)
    a_payer = total_collectee - deductible
    return {
        "periode": periode,
        "lignes_par_taux": lignes,
        "total_base_ht": _money(total_base),
        "tva_collectee": _money(total_collectee),
        "tva_deductible_estimee": _money(deductible),
        "tva_a_payer": _money(a_payer),
        "credit_tva": _money(-a_payer) if a_payer < 0 else 0.0,
        "note": "CA3 simplifiee: TVA collectee ventilee par taux infere depuis les factures "
                "(tax_amount global), TVA deductible estimee depuis les depenses. "
                "Ventilation ligne par ligne requiert un champ TVA par ligne de facture.",
    }


def estimate_deductible_vat(expense_transactions, default_rate=20.0):
    """Estime la TVA deductible: montants supposes TTC au taux par defaut.

    TVA = montant * taux / (100 + taux).
    """
    rate = dec(default_rate)
    total = D("0")
    for tx in expense_transactions or []:
        amt = dec(tx.get("amount"))
        if tx.get("direction") == "credit":
            amt = -amt
        total += amt * rate / (D("100") + rate)
    return total.quantize(D("0.01"))


# ------------------------------------------------------------------ FEC (4.4)

FEC_HEADER = (
    "JournalCode;JournalLib;EcritureNum;EcritureDate;CompteNum;CompteLib;"
    "Debit;Credit;EcritureLib;PieceRef;PieceDate;PieceLib"
)


def _fec_date(d) -> str:
    if d is None:
        return ""
    if isinstance(d, date):
        return d.strftime("%Y%m%d")
    s = str(d)[:10].replace("-", "")
    return s if len(s) == 8 else ""


def _fec_amount(v) -> str:
    return f"{dec(v):.2f}".replace(".", ",")


def _fec_clean(v, maxlen=200) -> str:
    s = str(v if v is not None else "")
    s = s.replace(";", " ").replace("\r", " ").replace("\n", " ").strip()
    return s[:maxlen]


def build_fec_lines_from_transactions(transactions):
    """Reconstruit des ecritures FEC equilibrees depuis les Transaction.

    Chaque transaction donne 2 lignes: compte bancaire (512000 par
    defaut ou compte du plan lie au Account) et contrepartie
    (code categorie si present, sinon 707000 en recette / 606000 en
    depense). Retourne (lignes, warnings) - une ecriture desequilibree
    est signalee et exclue.
    """
    lignes, warnings = [], []
    num = 0
    for tx in transactions or []:
        amt = dec(tx.get("amount"))
        if amt == 0:
            continue
        amt = abs(amt)
        direction = str(tx.get("direction") or "debit").lower()
        bank_code = _fec_clean(tx.get("account_number") or "512000", 20)
        bank_lib = _fec_clean(tx.get("account_name") or "Banque", 100)
        cat_code = _fec_clean(tx.get("category_code") or "", 20)
        cat_lib = _fec_clean(tx.get("category_name") or "", 100)
        if direction == "credit":
            if not cat_code:
                cat_code, cat_lib = "707000", cat_lib or "Ventes de marchandises"
            pair = [
                (bank_code, bank_lib, amt, D("0")),
                (cat_code, cat_lib, D("0"), amt),
            ]
        else:
            if not cat_code:
                cat_code, cat_lib = "606000", cat_lib or "Achats non stockes"
            pair = [
                (cat_code, cat_lib, amt, D("0")),
                (bank_code, bank_lib, D("0"), amt),
            ]
        debit_total = sum(p[2] for p in pair)
        credit_total = sum(p[3] for p in pair)
        if debit_total != credit_total:
            warnings.append(f"Ecriture ignoree (des equilibree): transaction {tx.get('id')}")
            continue
        num += 1
        ecriture_num = str(num)
        edate = _fec_date(tx.get("transaction_date"))
        libelle = _fec_clean(tx.get("label") or tx.get("description") or "Operation", 200)
        piece_ref = _fec_clean(tx.get("reference") or tx.get("id") or "", 100)
        for compte_num, compte_lib, debit, credit in pair:
            lignes.append({
                "JournalCode": "BQ",
                "JournalLib": "Banque",
                "EcritureNum": ecriture_num,
                "EcritureDate": edate,
                "CompteNum": compte_num,
                "CompteLib": compte_lib or compte_num,
                "Debit": _fec_amount(debit),
                "Credit": _fec_amount(credit),
                "EcritureLib": libelle,
                "PieceRef": piece_ref,
                "PieceDate": edate,
                "PieceLib": libelle,
            })
    return lignes, warnings


def build_fec_lines_from_invoices(invoices):
    """Repli FEC ventes depuis les factures si aucune transaction.

    Ecritures VE equilibrees: 411 (client) debit TTC / 707000 credit
    HT / 445710 credit TVA. Les avoirs (montants negatifs) inversent
    les sens debit/credit.
    """
    lignes, warnings = [], []
    num = 0
    for inv in invoices or []:
        ht = dec(inv.get("subtotal"))
        tax = dec(inv.get("tax_amount"))
        ttc = dec(inv.get("total"))
        if ttc == 0 and (ht != 0 or tax != 0):
            ttc = ht + tax
        if ht == 0 and tax == 0 and ttc == 0:
            continue
        if abs(ttc) != abs(ht + tax):
            warnings.append(
                f"Ecriture ignoree (des equilibree): facture {inv.get('invoice_number')}"
            )
            continue
        num += 1
        edate = _fec_date(inv.get("issue_date"))
        client = _fec_clean(inv.get("customer_name") or "Client", 100)
        libelle = _fec_clean(f"Facture {inv.get('invoice_number') or ''}", 200)
        negatif = ttc < 0
        rows = [
            ("411000", f"Clients - {client}", D("0") if negatif else abs(ttc), abs(ttc) if negatif else D("0")),
            ("707000", "Ventes de marchandises", abs(ht) if negatif else D("0"), D("0") if negatif else abs(ht)),
        ]
        if tax != 0:
            rows.append(("445710", "TVA collectee",
                         abs(tax) if negatif else D("0"), D("0") if negatif else abs(tax)))
        for compte_num, compte_lib, debit, credit in rows:
            lignes.append({
                "JournalCode": "VE",
                "JournalLib": "Ventes",
                "EcritureNum": str(num),
                "EcritureDate": edate,
                "CompteNum": compte_num,
                "CompteLib": compte_lib,
                "Debit": _fec_amount(debit),
                "Credit": _fec_amount(credit),
                "EcritureLib": libelle,
                "PieceRef": _fec_clean(inv.get("invoice_number") or "", 100),
                "PieceDate": edate,
                "PieceLib": libelle,
            })
    return lignes, warnings


def format_fec(lignes) -> str:
    cols = FEC_HEADER.split(";")
    out = [FEC_HEADER]
    for ligne in lignes or []:
        out.append(";".join(
            str(ligne.get(c, "0,00")) if c in ("Debit", "Credit")
            else _fec_clean(str(ligne.get(c, "")), 500)
            for c in cols))
    return "\r\n".join(out) + "\r\n"


def validate_fec_balance(lignes):
    """Retourne la liste des EcritureNum desequilibres (debit != credit)."""
    par_ecriture = {}
    for ligne in lignes or []:
        num = ligne.get("EcritureNum", "")
        debit = dec(str(ligne.get("Debit", "0")).replace(",", "."))
        credit = dec(str(ligne.get("Credit", "0")).replace(",", "."))
        tot = par_ecriture.setdefault(num, [D("0"), D("0")])
        tot[0] += debit
        tot[1] += credit
    return [n for n, (d, c) in par_ecriture.items() if d != c]


# ------------------------------------------------- PCG + categorisation (5.3)

PCG_PLAN = {
    "1": {"label": "Capitaux", "comptes": [
        ("101000", "Capital social"), ("106000", "Reserves"), ("110000", "Report a nouveau"),
        ("120000", "Resultat de l'exercice"), ("164000", "Emprunts aupres des etablissements de credit")]},
    "2": {"label": "Immobilisations", "comptes": [
        ("205000", "Concessions et droits similaires, brevets"), ("213000", "Constructions"),
        ("215000", "Installations techniques, materiel et outillage industriel"),
        ("218200", "Materiel de transport"), ("218300", "Materiel de bureau et informatique"),
        ("280000", "Amortissements des immobilisations")]},
    "3": {"label": "Stocks et en-cours", "comptes": [
        ("307000", "Marchandises"), ("370000", "Stocks de marchandises"),
        ("380000", "Approvisionnements"), ("390000", "Depreciation des stocks")]},
    "4": {"label": "Comptes de tiers", "comptes": [
        ("401000", "Fournisseurs"), ("411000", "Clients"), ("421000", "Personnel - remunerations dues"),
        ("431000", "Securite sociale"), ("445510", "TVA a payer"), ("445660", "TVA deductible sur ABS"),
        ("445710", "TVA collectee"), ("447000", "Autres impots, taxes et versements assimiles")]},
    "5": {"label": "Comptes financiers", "comptes": [
        ("512000", "Banques comptes courants"), ("530000", "Caisse"), ("580000", "Virements internes")]},
    "6": {"label": "Comptes de charges", "comptes": [
        ("601000", "Achats de matieres premieres"), ("602000", "Autres approvisionnements"),
        ("604000", "Achats d'etudes et de prestations de services"), ("606000", "Achats non stockes de matieres et fournitures"),
        ("613000", "Locations"), ("613200", "Locations immobilieres"), ("615000", "Entretien et reparations"),
        ("616000", "Primes d'assurance"), ("622000", "Honoraires"), ("625000", "Deplacements, missions et receptions"),
        ("626000", "Frais postaux et de telecommunications"), ("627000", "Services bancaires et assimiles"),
        ("631000", "Taxes sur les remunerations"), ("633000", "Versements liberatoires"),
        ("641000", "Remunerations du personnel"), ("645000", "Charges de securite sociale et de prevoyance"),
        ("661000", "Charges d'interets"), ("671000", "Charges exceptionnelles sur operations de gestion")]},
    "7": {"label": "Comptes de produits", "comptes": [
        ("701000", "Ventes de produits finis"), ("706000", "Prestations de services"),
        ("707000", "Ventes de marchandises"), ("708000", "Produits des activites annexes"),
        ("758000", "Produits divers de gestion courante"), ("771000", "Produits exceptionnels sur operations de gestion")]},
    "8": {"label": "Comptes speciaux (engagements)", "comptes": [
        ("801000", "Engagements donnes"), ("811000", "Engagements recus")]},
    "9": {"label": "Comptes analytiques", "comptes": [
        ("900000", "Comptes reflechis (analytique)")]},
    "0": {"label": "Comptes de controle", "comptes": [
        ("000000", "Controle")]},
}

# Ordre des regles: du plus specifique au plus generique.
# (mots-cles normalises sans accents, compte PCG, libelle, classe, confiance)
CATEGORIZATION_RULES = [
    (["edf", "engie", "electricite", "gaz naturel", "veolia eau", "saur"], "606100", "Electricite / energie", "6", 92),
    (["orange", "free mobile", "freebox", "sfr", "bouygues telecom", "telecom"], "626000", "Telecommunications", "6", 92),
    (["loyer", "location bureaux", "bail commercial", "garantie loyer"], "613200", "Locations immobilieres", "6", 95),
    (["salaire", "salarial", "paie", "bulletin de paie", "urssaf", "agirc", "arrco", "cpam"], "641000", "Remunerations du personnel", "6", 93),
    (["carburant", "essence", "gazole", "diesel", "station service", "totalenergies", "shell"], "606110", "Carburants", "6", 90),
    (["restaurant", "repas", "cantine", "ticket restaurant", "edenred", "lunch"], "625700", "Repas d'affaires", "6", 78),
    (["hotel", "hebergement", "airbnb", "booking"], "625100", "Deplacements - hebergement", "6", 80),
    (["avion", "sncf", "train", "voyage", "deplacement"], "625100", "Deplacements", "6", 78),
    (["assurance", "mutuelle", "rc pro", "gan assurances", "axa"], "616000", "Primes d'assurance", "6", 90),
    (["banque", "agios", "frais bancaires", "commission banque"], "627000", "Services bancaires", "6", 85),
    (["interet", "interets", "pret", "credit bancaire", "emprunt"], "661000", "Charges d'interets", "6", 82),
    (["honoraire", "avocat", "notaire", "expert comptable", "comptable", "audit"], "622600", "Honoraires", "6", 85),
    (["logiciel", "saas", "abonnement logiciel", "microsoft 365", "google workspace", "adobe"], "604000", "Prestations de services (logiciels)", "6", 82),
    (["abonnement", "cotisation", "syndicat"], "628000", "Autres services exterieurs", "6", 70),
    (["fourniture", "papeterie", "bureau", "cartouche", "impression"], "606300", "Fournitures de bureau", "6", 80),
    (["entretien", "reparation", "maintenance", "nettoyage", "menage"], "615000", "Entretien et reparations", "6", 80),
    (["publicite", "marketing", "google ads", "facebook ads", "communication"], "623000", "Publicite, publications, relations publiques", "6", 80),
    (["timbre", "poste", "colis", "chronopost", "dhl", "fedex", "la poste"], "626100", "Frais postaux", "6", 85),
    (["impot", "taxe fonciere", "cfe", "taxe professionnelle", "amende"], "635110", "Impots et taxes directs", "6", 82),
    (["tva", "tresor public", "dgfip"], "445510", "TVA a payer", "4", 85),
    (["client", "paiement client", "virement recu", "encaissement"], "411000", "Clients", "4", 75),
    (["vente", "chiffre d affaires", "honoraires recus"], "706000", "Prestations de services", "7", 80),
    (["fournisseur", "achat marchandise", "stock"], "607000", "Achats de marchandises", "6", 72),
    (["leasing", "location materiel", "credit bail"], "612200", "Credit-bail mobilier", "6", 78),
    (["formation", "stage", "seminaire"], "618100", "Documentation et formation", "6", 75),
    (["telephone", "mobile", "internet"], "626200", "Telecommunications", "6", 75),
]


def categoriser(description, montant=0):
    """Suggere un compte PCG depuis le libelle (regles mots-cles FR).

    Convention bancaire: montant > 0 = recette (credit), montant < 0
    = depense. Retourne toujours une suggestion (jamais d'exception),
    confiance 0-100.
    """
    texte = _strip_accents(str(description or "")).lower()
    amt = dec(montant)
    is_credit = amt > 0

    meilleures = []
    for mots, code, libelle, classe, confiance in CATEGORIZATION_RULES:
        for mot in mots:
            m = _strip_accents(mot).lower()
            if m and re.search(r"(?<!\w)" + re.escape(m) + r"(?!\w)", texte):
                meilleures.append({
                    "compte": code, "libelle": libelle, "classe": classe,
                    "confiance": confiance, "motif": f"Mot-cle detecte: '{mot}'",
                })
                break
    if meilleures:
        meilleures.sort(key=lambda r: r["confiance"], reverse=True)
        top = dict(meilleures[0])
        top["description"] = description
        top["alternatives"] = meilleures[1:3]
        return top

    if is_credit:
        return {"compte": "512000", "libelle": "Banques (recette non identifiee)",
                "classe": "5", "confiance": 30,
                "motif": "Aucun mot-cle reconnu, montant positif (credit)",
                "description": description, "alternatives": [
                    {"compte": "706000", "libelle": "Prestations de services", "classe": "7", "confiance": 40, "motif": "Hypothese recette"}]}
    return {"compte": "606000", "libelle": "Achats non stockes",
            "classe": "6", "confiance": 30,
            "motif": "Aucun mot-cle reconnu, montant negatif (depense)",
            "description": description, "alternatives": [
                {"compte": "604000", "libelle": "Achats d'etudes et de prestations de services", "classe": "6", "confiance": 40, "motif": "Hypothese prestation"}]}


# ------------------------------------------------------------- Relances (2.7)

def relance_level(jours_retard: int):
    if jours_retard >= 45:
        return 3, "Mise en demeure"
    if jours_retard >= 21:
        return 2, "Relance formelle"
    if jours_retard >= 7:
        return 1, "Relance polie"
    return 0, "En attente (J+1 a J+6)"


def penalty_rate(taux_bce, taux_legal) -> float:
    """Taux LME applicable: max(BCE + 10 pts, 3 x taux legal)."""
    return max(float(taux_bce) + 10.0, 3.0 * float(taux_legal))


def penalty_amount(reste_du, jours_retard, taux_bce, taux_legal):
    taux = penalty_rate(taux_bce, taux_legal)
    if jours_retard <= 0 or dec(reste_du) <= 0:
        return taux, D("0.00")
    montant = dec(reste_du) * dec(taux) / D("100") * dec(jours_retard) / D("365")
    return taux, montant.quantize(D("0.01"))


# ---------------------------------------------------------------- Budgets (3.2)

def budget_alert_level(pourcentage):
    if pourcentage is None:
        return "indetermine"
    if pourcentage >= 120:
        return "critique"
    if pourcentage >= 100:
        return "depassement"
    if pourcentage >= 80:
        return "vigilance"
    return "ok"


def compare_budgets(reel_par_categorie, budgets):
    """reel_par_categorie: {categorie: Decimal}; budgets: {categorie: Decimal prevu}."""
    lignes = []
    categories = set((reel_par_categorie or {}).keys()) | set((budgets or {}).keys())
    for cat in sorted(categories):
        reel = dec((reel_par_categorie or {}).get(cat))
        prevu = dec((budgets or {}).get(cat)) if budgets and cat in budgets else None
        pct = float((reel / prevu * D("100")).quantize(D("0.1"))) if prevu and prevu > 0 else None
        lignes.append({
            "categorie": cat,
            "budget_prevu": _money(prevu) if prevu is not None else None,
            "reel": _money(reel),
            "reste": _money(prevu - reel) if prevu is not None else None,
            "pourcentage_consomme": pct,
            "alerte": budget_alert_level(pct),
        })
    return lignes


# ------------------------------------------------------------- Anomalies (5.4)

def detect_anomalies(transactions):
    """Montant > 3x la moyenne de sa categorie (categorie avec >= 3 lignes)."""
    par_cat = {}
    for tx in transactions or []:
        cat = tx.get("category_name") or tx.get("category_id") or "Sans categorie"
        par_cat.setdefault(str(cat), []).append(tx)

    anomalies = []
    for cat, lignes in par_cat.items():
        if len(lignes) < 3:
            continue
        montants = [abs(dec(t.get("amount"))) for t in lignes]
        moyenne = sum(montants) / D(len(montants))
        if moyenne <= 0:
            continue
        seuil = moyenne * D("3")
        for tx, montant in zip(lignes, montants, strict=False):
            if montant > seuil:
                anomalies.append({
                    "transaction_id": str(tx.get("id") or ""),
                    "categorie": cat,
                    "description": tx.get("label") or tx.get("description") or "",
                    "montant": _money(montant),
                    "moyenne_categorie": _money(moyenne),
                    "multiple": float((montant / moyenne).quantize(D("0.1"))) if moyenne else 0.0,
                    "date": str(tx.get("transaction_date") or ""),
                })
    anomalies.sort(key=lambda a: a["montant"], reverse=True)
    return anomalies


# ------------------------------------------------- Recurrents / projections (3.3/3.4)

FREQUENCIES = ("daily", "weekly", "biweekly", "monthly", "quarterly", "yearly")


def add_interval(d: date, frequency: str, interval_count: int = 1) -> date:
    n = max(1, int(interval_count or 1))
    if frequency == "daily":
        return d + timedelta(days=n)
    if frequency == "weekly":
        return d + timedelta(days=7 * n)
    if frequency == "biweekly":
        return d + timedelta(days=14 * n)
    if frequency == "quarterly":
        return _add_months(d, 3 * n)
    if frequency == "yearly":
        return _add_months(d, 12 * n)
    return _add_months(d, n)  # monthly par defaut


def _add_months(d: date, months: int) -> date:
    month = d.month - 1 + months
    year = d.year + month // 12
    month = month % 12 + 1
    leap = year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
    days_in_month = [31, 29 if leap else 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1]
    return date(year, month, min(d.day, days_in_month))


def recurring_occurrences(start: date, frequency: str, interval_count: int,
                          horizon_end: date, end_date=None, max_occurrences=None,
                          already_done: int = 0):
    """Dates des prochaines occurrences <= horizon_end (plafonnees a 366)."""
    dates = []
    current = start
    done = int(already_done or 0)
    guard = 0
    while current <= horizon_end and guard < 366:
        guard += 1
        if end_date is not None and current > end_date:
            break
        if max_occurrences is not None and done >= int(max_occurrences):
            break
        dates.append(current)
        done += 1
        current = add_interval(current, frequency, interval_count)
    return dates


def next_run_date(start: date, frequency: str, interval_count: int) -> date:
    return add_interval(start, frequency, interval_count)


def project_cashflow(solde_actuel, factures_ouvertes, recurrents, moyenne_sortie_mensuelle,
                     horizons=(30, 60, 90, 365), today=None):
    """Projection simple par horizon et scenario.

    factures_ouvertes: [{due_date (date), reste (Decimal)}]
    recurrents: [{amount, frequency, interval_count, next_run_date, end_date}]
    moyenne_sortie_mensuelle: Decimal (historique debits / 30j prorate).
    Scenarios: pessimiste encaissements -20%, optimiste +20%.
    """
    today = today or date.today()
    base = dec(solde_actuel)
    moy = dec(moyenne_sortie_mensuelle)

    def _scenario(horizon_days, facteur):
        horizon_end = today + timedelta(days=horizon_days)
        encaissements = D("0")
        for f in factures_ouvertes or []:
            due = f.get("due_date")
            if due is None:
                due = today
            if isinstance(due, str):
                try:
                    due = date.fromisoformat(due[:10])
                except ValueError:
                    continue
            if due <= horizon_end:
                encaissements += dec(f.get("reste"))
        encaissements *= dec(facteur)

        sorties_rec = D("0")
        for r in recurrents or []:
            start = r.get("next_run_date")
            if isinstance(start, str):
                try:
                    start = date.fromisoformat(start[:10])
                except ValueError:
                    continue
            if start is None:
                continue
            occ = recurring_occurrences(
                start, str(r.get("frequency") or "monthly"),
                int(r.get("interval_count") or 1), horizon_end,
                end_date=r.get("end_date"),
            )
            sorties_rec += dec(r.get("amount")) * D(len(occ))

        sorties_hist = moy * D(horizon_days) / D("30")
        # Si des recurrents existent deja, l'historique les double-compterait
        # partiellement: on retient le max des deux estimations (conservateur).
        sorties = max(sorties_hist, sorties_rec) if recurrents else sorties_hist
        return {
            "horizon_jours": horizon_days,
            "date_cible": horizon_end.isoformat(),
            "encaissements_prevus": _money(encaissements),
            "decaissements_prevus": _money(sorties),
            "solde_projete": _money(base + encaissements - sorties),
        }

    result = {}
    for nom, facteur in (("pessimiste", "0.8"), ("realiste", "1"), ("optimiste", "1.2")):
        result[nom] = [_scenario(h, facteur) for h in horizons]
    result["solde_actuel"] = _money(base)
    result["moyenne_sortie_mensuelle"] = _money(moy)
    result["note"] = ("Projection par regles simples: factures ouvertes a echeance + "
                      "recurrents + moyenne historique de sorties. Scenarios +/-20% sur les encaissements.")
    return result


def compute_bfr(creances_clients, dettes_fournisseurs, stocks=0):
    """BFR simplifie = creances clients + stocks - dettes fournisseurs."""
    bfr = dec(creances_clients) + dec(stocks) - dec(dettes_fournisseurs)
    return {
        "creances_clients": _money(creances_clients),
        "stocks": _money(stocks),
        "dettes_fournisseurs": _money(dettes_fournisseurs),
        "bfr": _money(bfr),
        "note": "BFR simplifie: creances clients (factures ouvertes) + stocks (0, non suivi) - dettes fournisseurs estimees.",
    }
