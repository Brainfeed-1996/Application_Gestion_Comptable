"use client";

export type InvoiceDocumentKind = "invoice" | "quote";

export interface InvoiceDocumentProps {
  kind?: InvoiceDocumentKind;
  data: Record<string, unknown>;
  seller?: Record<string, unknown> | null;
}

interface NormalizedLine {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number;
  totalHT: number;
  vatAmount: number;
  totalTTC: number;
}

type Rec = Record<string, unknown>;

function isRecord(v: unknown): v is Rec {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function hasValue(v: unknown): boolean {
  if (v === undefined || v === null) return false;
  if (typeof v === "string") return v.trim() !== "";
  return true;
}

function getStr(source: Rec, keys: string[]): string | undefined {
  for (const k of keys) {
    const v = source[k];
    if (typeof v === "string" && v.trim() !== "") return v.trim();
    if (typeof v === "number" && Number.isFinite(v)) return String(v);
  }
  return undefined;
}

function getRaw(source: Rec, keys: string[]): unknown {
  for (const k of keys) {
    if (hasValue(source[k])) return source[k];
  }
  return undefined;
}

function toNumber(v: unknown): number {
  if (typeof v === "string") {
    const n = Number(v.trim().replace(/\s/g, "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}

function normalizeTaxRate(v: unknown): number {
  const r = toNumber(v);
  if (r <= 0) return 0;
  return r < 1 ? r * 100 : r;
}

function formatRate(rate: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(rate);
}

function formatQuantity(q: number): string {
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(Number.isFinite(q) ? q : 0);
}

function formatDateFr(v: unknown): string | undefined {
  if (!hasValue(v)) return undefined;
  const d = v instanceof Date ? v : new Date(String(v));
  if (Number.isNaN(d.getTime())) {
    const s = String(v).trim();
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    return undefined;
  }
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d);
}

const STATUS_LABELS: Record<string, string> = {
  draft: "Brouillon",
  sent: "Envoyée",
  viewed: "Vue",
  partial: "Partiellement payée",
  partially_paid: "Partiellement payée",
  paid: "Payée",
  overdue: "En retard",
  void: "Annulée",
  cancelled: "Annulée",
  canceled: "Annulée",
  refunded: "Remboursée",
  pending: "En attente",
  accepted: "Accepté",
  refused: "Refusé",
  rejected: "Refusé",
  expired: "Expiré",
  converted: "Converti en facture",
};

const LEGAL_PENALTY_DEFAULT =
  "Pénalités de retard : taux BCE majoré de 10 points (plancher 3× le taux d'intérêt légal), exigibles dès le lendemain de la date de règlement, sans rappel préalable.";
const LEGAL_RECOVERY_DEFAULT =
  "Indemnité forfaitaire pour frais de recouvrement : 40 € (clients professionnels).";
const LEGAL_FRANCHISE = "TVA non applicable, art. 293 B du CGI";
const LEGAL_REVERSE_CHARGE = "Autoliquidation : TVA due par le client assujetti.";

const BUSINESS_TYPE_LABELS: Record<string, string> = {
  sarl: "SARL",
  sas: "SAS",
  sa: "SA",
  sasu: "SASU",
  scp: "SCP",
  eurl: "EURL",
  autoentrepreneur: "Auto-entrepreneur",
  individual: "Entreprise individuelle",
  accounting_firm: "Cabinet comptable",
  syndicate: "Syndicat",
};

function resolveFlagMention(
  sources: Rec[],
  keys: string[],
  canonical: string
): string | undefined {
  for (const source of sources) {
    for (const k of keys) {
      const v = source[k];
      if (!hasValue(v)) continue;
      if (v === true) return canonical;
      if (typeof v === "number") {
        if (v !== 0) return canonical;
        continue;
      }
      if (typeof v === "string") {
        const s = v.trim();
        const low = s.toLowerCase();
        if (["false", "0", "non", "no", "none", "aucun"].includes(low)) {
          continue;
        }
        if (["true", "1", "oui", "yes"].includes(low)) return canonical;
        return s;
      }
    }
  }
  return undefined;
}

function resolveLegalText(
  sources: Rec[],
  keys: string[],
  label: string
): string | undefined {
  for (const source of sources) {
    const text = getStr(source, keys);
    if (text) {
      return text.toLowerCase().startsWith(label.toLowerCase())
        ? text
        : `${label} : ${text}`;
    }
  }
  return undefined;
}

function normalizeLines(raw: unknown): NormalizedLine[] {
  if (!Array.isArray(raw)) return [];
  const out: NormalizedLine[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const description =
      getStr(entry, ["description", "label", "name", "libelle"]) ??
      "Prestation";
    const quantity = toNumber(
      getRaw(entry, ["quantity", "qty", "quantite"])
    );
    const unitPrice = toNumber(
      getRaw(entry, ["unit_price", "unitPrice", "price", "prix_unitaire"])
    );
    const taxRate = normalizeTaxRate(
      getRaw(entry, ["tax_rate", "taxRate", "tvaRate", "tva_rate", "vat_rate"])
    );
    const totalHTRaw = getRaw(entry, [
      "total_ht",
      "totalHT",
      "totalHt",
      "montant_ht",
    ]);
    const totalHT = hasValue(totalHTRaw)
      ? toNumber(totalHTRaw)
      : quantity * unitPrice;
    const vatRaw = getRaw(entry, [
      "vat_amount",
      "vatAmount",
      "totalTVA",
      "total_tva",
      "tva_amount",
      "montant_tva",
    ]);
    const vatAmount = hasValue(vatRaw)
      ? toNumber(vatRaw)
      : (totalHT * taxRate) / 100;
    const ttcRaw = getRaw(entry, [
      "total_ttc",
      "totalTTC",
      "totalTtc",
      "total",
      "montant_ttc",
    ]);
    const totalTTC = hasValue(ttcRaw)
      ? toNumber(ttcRaw)
      : totalHT + vatAmount;
    out.push({
      description,
      quantity,
      unitPrice,
      taxRate,
      totalHT,
      vatAmount,
      totalTTC,
    });
  }
  return out;
}

export function InvoiceDocument({
  kind = "invoice",
  data,
  seller,
}: InvoiceDocumentProps) {
  const isQuote = kind === "quote";
  const title = isQuote ? "DEVIS" : "FACTURE";
  const safeData: Rec = isRecord(data) ? data : {};
  const party: Rec = isRecord(safeData.client)
    ? safeData.client
    : isRecord(safeData.customer)
      ? safeData.customer
      : {};

  const currencyRaw =
    getStr(safeData, ["currency", "devise"])?.toUpperCase() ?? "EUR";
  const currency = /^[A-Z]{3}$/.test(currencyRaw) ? currencyRaw : "EUR";
  const money = (v: number): string => {
    const n = Number.isFinite(v) ? v : 0;
    try {
      return new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency,
      }).format(n);
    } catch {
      return new Intl.NumberFormat("fr-FR", {
        style: "currency",
        currency: "EUR",
      }).format(n);
    }
  };

  const number =
    getStr(safeData, [
      "invoice_number",
      "quote_number",
      "number",
      "numero",
      "id",
    ]) ?? "—";
  const statusRaw = getStr(safeData, ["status", "statut"]);
  const statusLabel = statusRaw
    ? (STATUS_LABELS[statusRaw.toLowerCase()] ?? statusRaw)
    : undefined;

  const issueDate = formatDateFr(
    getRaw(safeData, ["issue_date", "issueDate", "date", "created_at"])
  );
  const dueDate = formatDateFr(
    getRaw(safeData, ["due_date", "dueDate", "echeance"])
  );
  const validUntil = formatDateFr(
    getRaw(safeData, ["valid_until", "validUntil", "validity_date", "expires_at"])
  );
  const serviceDate = formatDateFr(
    getRaw(safeData, [
      "delivery_date",
      "service_date",
      "sale_date",
      "date_prestation",
      "date_de_prestation",
      "prestation_date",
      "deliveryDate",
      "serviceDate",
      "saleDate",
    ])
  );
  const orderReference = getStr(safeData, [
    "purchase_order_number",
    "purchase_order",
    "order_reference",
    "order_number",
    "order_ref",
    "bon_de_commande",
    "bon_de_commande_number",
    "reference_commande",
    "customer_order_number",
  ]);

  const sellerRec: Rec = isRecord(seller) ? seller : {};
  const sellerName =
    getStr(sellerRec, ["legalName", "legal_name", "name", "raison_sociale"]) ??
    "Application Comptable";
  const sellerAddressLines: string[] = [];
  const sAddr = getStr(sellerRec, ["address", "adresse"]);
  if (sAddr) sellerAddressLines.push(sAddr);
  const sCityParts = [
    getStr(sellerRec, ["postalCode", "postal_code", "zip"]),
    getStr(sellerRec, ["city", "ville"]),
  ].filter(Boolean);
  if (sCityParts.length) sellerAddressLines.push(sCityParts.join(" "));
  const sCountry = getStr(sellerRec, ["country", "pays"]);
  if (sCountry && sCountry.toLowerCase() !== "france") {
    sellerAddressLines.push(sCountry);
  }
  const sellerSiret = getStr(sellerRec, ["siret"]);
  const sellerSiren = getStr(sellerRec, ["siren"]);
  const sellerVat = getStr(sellerRec, [
    "vatNumber",
    "vat_number",
    "tva_intra",
    "vat",
  ]);
  const explicitLegalForm = getStr(sellerRec, [
    "legal_form",
    "legalForm",
    "forme_juridique",
    "formeJuridique",
  ]);
  const businessTypeRaw = getStr(sellerRec, ["business_type", "businessType"]);
  const businessTypeLabel = businessTypeRaw
    ? BUSINESS_TYPE_LABELS[businessTypeRaw.trim().toLowerCase()]
    : undefined;
  const sellerLegalForm = explicitLegalForm
    ? (BUSINESS_TYPE_LABELS[explicitLegalForm.trim().toLowerCase()] ??
      explicitLegalForm)
    : businessTypeLabel;
  const sellerCapital = getStr(sellerRec, [
    "share_capital",
    "capital_social",
    "capitalSocial",
    "capital",
  ]);
  const sellerEmail = getStr(sellerRec, ["email"]);
  const sellerPhone = getStr(sellerRec, ["phone", "telephone"]);

  const buyerName =
    getStr(safeData, [
      "customer_name",
      "customerName",
      "clientName",
      "client_name",
      "buyer_name",
    ]) ??
    getStr(party, ["name", "raison_sociale", "legalName", "legal_name"]) ??
    "Client";
  const buyerAddress =
    getStr(safeData, [
      "customer_address",
      "customerAddress",
      "clientAddress",
      "client_address",
      "buyer_address",
    ]) ?? getStr(party, ["address", "adresse"]);
  const buyerEmail =
    getStr(safeData, [
      "customer_email",
      "customerEmail",
      "clientEmail",
      "client_email",
      "buyer_email",
    ]) ?? getStr(party, ["email"]);
  const buyerVat =
    getStr(safeData, [
      "customer_vat_number",
      "customerVatNumber",
      "client_vat_number",
      "buyer_vat_number",
    ]) ??
    getStr(party, ["vat_number", "vatNumber", "tva_intra"]);

  const lines = normalizeLines(
    Array.isArray(safeData.items)
      ? safeData.items
      : Array.isArray(safeData.lines)
        ? safeData.lines
        : undefined
  );
  const hasLines = lines.length > 0;

  const discount = Math.max(
    0,
    toNumber(
      getRaw(safeData, [
        "discount_amount",
        "discountAmount",
        "remise",
        "discount",
      ])
    )
  );
  const subtotalFieldRaw = getRaw(safeData, [
    "subtotal",
    "totalHT",
    "total_ht",
    "sub_total",
  ]);
  const taxFieldRaw = getRaw(safeData, [
    "tax_amount",
    "taxAmount",
    "totalTVA",
    "total_tva",
    "vat_amount",
    "tva_amount",
    "total_vat",
  ]);
  const totalFieldRaw = getRaw(safeData, [
    "total",
    "totalTTC",
    "total_ttc",
    "amount",
  ]);
  const sumHT = lines.reduce((s, l) => s + l.totalHT, 0);
  const sumVAT = lines.reduce((s, l) => s + l.vatAmount, 0);
  const sumTTC = lines.reduce((s, l) => s + l.totalTTC, 0);

  let subtotalHT: number;
  let vatTotal: number;
  let totalTTC: number;
  if (hasLines) {
    subtotalHT = sumHT;
    vatTotal = sumVAT;
    totalTTC = discount > 0 ? sumHT - discount + sumVAT : sumTTC;
    if (discount <= 0 && hasValue(totalFieldRaw)) {
      const fieldTotal = toNumber(totalFieldRaw);
      if (fieldTotal > 0 && Math.abs(fieldTotal - sumTTC) > 0.005) {
        vatTotal = Math.max(0, fieldTotal - sumHT);
        totalTTC = fieldTotal;
      }
    }
  } else {
    const fieldTotal = hasValue(totalFieldRaw) ? toNumber(totalFieldRaw) : NaN;
    const fieldHT = hasValue(subtotalFieldRaw)
      ? toNumber(subtotalFieldRaw)
      : NaN;
    const fieldVAT = hasValue(taxFieldRaw) ? toNumber(taxFieldRaw) : NaN;
    if (Number.isFinite(fieldTotal) && fieldTotal > 0) {
      totalTTC = fieldTotal;
    } else if (Number.isFinite(fieldHT)) {
      totalTTC =
        fieldHT -
        discount +
        (Number.isFinite(fieldVAT) ? fieldVAT : 0);
    } else {
      totalTTC = 0;
    }
    if (Number.isFinite(fieldHT)) {
      subtotalHT = fieldHT;
    } else if (Number.isFinite(fieldVAT)) {
      subtotalHT = Math.max(0, totalTTC + discount - fieldVAT);
    } else {
      subtotalHT = Math.max(0, totalTTC + discount);
    }
    if (Number.isFinite(fieldVAT)) {
      vatTotal = fieldVAT;
    } else {
      vatTotal = Math.max(0, totalTTC - subtotalHT + discount);
    }
  }

  const totalPaidRaw = getRaw(safeData, [
    "total_paid",
    "totalPaid",
    "amount_paid",
    "paid_amount",
    "acompte",
  ]);
  const hasTotalPaid = hasValue(totalPaidRaw);
  const totalPaid = hasTotalPaid ? toNumber(totalPaidRaw) : 0;
  const amountDue = Math.max(0, totalTTC - (hasTotalPaid ? totalPaid : 0));

  const vatByRate = new Map<number, number>();
  if (hasLines) {
    for (const l of lines) {
      vatByRate.set(l.taxRate, (vatByRate.get(l.taxRate) ?? 0) + l.vatAmount);
    }
  }
  const vatRates: Array<[number, number]> = [];
  vatByRate.forEach((amt, rate) => {
    if (amt !== 0 || hasLines) vatRates.push([rate, amt]);
  });
  vatRates.sort((a, b) => a[0] - b[0]);
  const showVatBreakdown = vatRates.length > 1;
  const singleRate =
    vatRates.length === 1 ? vatRates[0][0] : undefined;

  const notes = getStr(safeData, ["notes", "note", "remarks", "commentaire"]);
  const terms = getStr(safeData, [
    "terms",
    "payment_terms",
    "paymentTerms",
    "conditions",
  ]);

  const franchiseMention = resolveFlagMention(
    [sellerRec, safeData],
    [
      "franchise_tva",
      "is_franchise",
      "vat_franchise",
      "franchise",
      "tva_franchise",
      "franchise_de_tva",
    ],
    LEGAL_FRANCHISE
  );
  const reverseChargeMention = resolveFlagMention(
    [safeData, sellerRec],
    [
      "autoliquidation",
      "reverse_charge",
      "is_reverse_charge",
      "reverseCharge",
      "autoliquidation_tva",
      "tva_autoliquidation",
    ],
    LEGAL_REVERSE_CHARGE
  );
  const earlyPaymentRaw =
    getRaw(safeData, [
      "early_payment_discount",
      "escompte",
      "escompte_text",
      "early_payment_discount_text",
      "discount_early_payment",
      "escompte_paiement_anticipe",
    ]) ??
    getRaw(sellerRec, [
      "early_payment_discount",
      "escompte",
      "escompte_text",
      "early_payment_discount_text",
      "discount_early_payment",
      "escompte_paiement_anticipe",
    ]);
  let escompteLine = "Escompte pour paiement anticipé : néant";
  if (typeof earlyPaymentRaw === "string" && earlyPaymentRaw.trim() !== "") {
    const text = earlyPaymentRaw.trim();
    if (/^-?[\d\s.,]+%?$/.test(text)) {
      escompteLine = `Escompte pour paiement anticipé : ${formatRate(normalizeTaxRate(text))} %`;
    } else if (/^escompte/i.test(text)) {
      escompteLine = text;
    } else {
      escompteLine = `Escompte pour paiement anticipé : ${text}`;
    }
  } else if (
    typeof earlyPaymentRaw === "number" &&
    Number.isFinite(earlyPaymentRaw) &&
    earlyPaymentRaw !== 0
  ) {
    escompteLine = `Escompte pour paiement anticipé : ${formatRate(normalizeTaxRate(earlyPaymentRaw))} %`;
  }
  const penaltyText =
    resolveLegalText(
      [sellerRec, safeData],
      [
        "late_payment_penalty_text",
        "penalites_retard",
        "penalites_de_retard",
        "late_penalty_text",
        "penalty_text",
        "late_payment_penalties",
      ],
      "Pénalités de retard"
    ) ?? LEGAL_PENALTY_DEFAULT;
  const recoveryText =
    resolveLegalText(
      [sellerRec, safeData],
      [
        "recovery_indemnity_text",
        "indemnite_forfaitaire_text",
        "indemnity_text",
        "recouvrement_text",
        "forfait_recouvrement",
        "indemnite_recouvrement",
      ],
      "Indemnité forfaitaire pour frais de recouvrement"
    ) ?? LEGAL_RECOVERY_DEFAULT;

  const fallbackLineHT = subtotalHT;
  const fallbackLineTTC = totalTTC;

  return (
    <>
      <style>{`@page{size:A4;margin:12mm}@media print{body{background:#fff!important}.no-print{display:none!important}.inv-doc-sheet{box-shadow:none!important;max-width:none!important;width:100%!important;padding:0!important;margin:0!important}}`}</style>
      <article
        className="inv-doc-sheet mx-auto w-full max-w-[210mm] bg-white p-6 text-neutral-900 shadow-lg sm:p-10 print:p-0 print:shadow-none"
        style={{ printColorAdjust: "exact", WebkitPrintColorAdjust: "exact" }}
        aria-label={isQuote ? `Devis ${number}` : `Facture ${number}`}
      >
        <div className="border-t-4 border-neutral-900 pt-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="min-w-0 max-w-sm">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                {isQuote ? "Émetteur" : "Facturé par"}
              </p>
              <p className="mt-1 text-lg font-bold leading-tight">
                {sellerName}
              </p>
              {sellerAddressLines.map((line) => (
                <p key={line} className="text-sm leading-snug text-neutral-600">
                  {line}
                </p>
              ))}
              {sellerLegalForm ? (
                <p className="text-sm text-neutral-600">
                  Forme juridique : {sellerLegalForm}
                </p>
              ) : null}
              {sellerCapital ? (
                <p className="text-sm text-neutral-600">
                  Capital : {sellerCapital}
                </p>
              ) : null}
              {sellerSiren ? (
                <p className="mt-1 text-sm text-neutral-600">
                  SIREN : {sellerSiren}
                </p>
              ) : null}
              {sellerSiret ? (
                <p className="text-sm text-neutral-600">SIRET : {sellerSiret}</p>
              ) : null}
              {sellerVat ? (
                <p className="text-sm text-neutral-600">
                  TVA intracommunautaire : {sellerVat}
                </p>
              ) : null}
              {sellerEmail ? (
                <p className="text-sm text-neutral-600">{sellerEmail}</p>
              ) : null}
              {sellerPhone ? (
                <p className="text-sm text-neutral-600">{sellerPhone}</p>
              ) : null}
            </div>

            <div className="text-right">
              <h1 className="text-4xl font-extrabold tracking-tight text-neutral-900 sm:text-5xl">
                {title}
              </h1>
              <p className="mt-2 text-lg font-semibold text-neutral-700">
                N° {number}
              </p>
              {statusLabel ? (
                <span className="mt-2 inline-block rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white print:hidden">
                  {statusLabel}
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-10 gap-y-2 border-y border-neutral-200 bg-neutral-50 px-4 py-3 text-sm">
            {issueDate ? (
              <p>
                <span className="font-semibold text-neutral-500">
                  {isQuote ? "Émis le : " : "Date d’émission : "}
                </span>
                {issueDate}
              </p>
            ) : null}
            {!isQuote && dueDate ? (
              <p>
                <span className="font-semibold text-neutral-500">
                  Date d’échéance :{" "}
                </span>
                {dueDate}
              </p>
            ) : null}
            {serviceDate ? (
              <p>
                <span className="font-semibold text-neutral-500">
                  Date de vente / prestation :{" "}
                </span>
                {serviceDate}
              </p>
            ) : null}
            {orderReference ? (
              <p>
                <span className="font-semibold text-neutral-500">
                  N° de bon de commande :{" "}
                </span>
                {orderReference}
              </p>
            ) : null}
            {isQuote && validUntil ? (
              <p>
                <span className="font-semibold text-neutral-500">
                  Valable jusqu’au :{" "}
                </span>
                {validUntil}
              </p>
            ) : null}
            <p className="ml-auto">
              <span className="font-semibold text-neutral-500">Devise : </span>
              {currency}
            </p>
          </div>

          <div className="mt-6 max-w-md">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
              {isQuote ? "Client" : "Facturer à"}
            </p>
            <p className="mt-1 text-base font-bold">{buyerName}</p>
            {buyerAddress ? (
              <p className="whitespace-pre-line text-sm leading-snug text-neutral-600">
                {buyerAddress}
              </p>
            ) : null}
            {buyerEmail ? (
              <p className="text-sm text-neutral-600">{buyerEmail}</p>
            ) : null}
            {buyerVat ? (
              <p className="text-sm text-neutral-600">
                TVA intracommunautaire : {buyerVat}
              </p>
            ) : null}
          </div>
        </div>

        <div className="mt-8 overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="bg-neutral-900 text-left text-white">
                <th scope="col" className="px-3 py-2.5 font-semibold">
                  Description
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Qté
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Prix unit. HT
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  TVA %
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Total HT
                </th>
                <th scope="col" className="px-3 py-2.5 text-right font-semibold">
                  Total TTC
                </th>
              </tr>
            </thead>
            <tbody>
              {hasLines ? (
                lines.map((line, i) => (
                  <tr key={`${line.description}-${i}`} className="border-b border-neutral-200">
                    <td className="px-3 py-2.5">{line.description}</td>
                    <td className="px-3 py-2.5 text-right">
                      {formatQuantity(line.quantity)}
                    </td>
                    <td className="px-3 py-2.5 text-right">{money(line.unitPrice)}</td>
                    <td className="px-3 py-2.5 text-right">
                      {formatRate(line.taxRate)} %
                    </td>
                    <td className="px-3 py-2.5 text-right">{money(line.totalHT)}</td>
                    <td className="px-3 py-2.5 text-right font-medium">
                      {money(line.totalTTC)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr className="border-b border-neutral-200">
                  <td className="px-3 py-2.5">Prestation</td>
                  <td className="px-3 py-2.5 text-right">1</td>
                  <td className="px-3 py-2.5 text-right">{money(fallbackLineHT)}</td>
                  <td className="px-3 py-2.5 text-right">—</td>
                  <td className="px-3 py-2.5 text-right">{money(fallbackLineHT)}</td>
                  <td className="px-3 py-2.5 text-right font-medium">
                    {money(fallbackLineTTC)}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-6 flex flex-wrap items-start justify-between gap-6">
          <div className="min-w-0 flex-1 space-y-4 text-sm">
            {terms ? (
              <section>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  {isQuote ? "Conditions" : "Conditions de paiement"}
                </h2>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-neutral-700">
                  {terms}
                </p>
                {isQuote && validUntil ? (
                  <p className="mt-1 leading-relaxed text-neutral-700">
                    Devis valable jusqu’au {validUntil}.
                  </p>
                ) : null}
              </section>
            ) : isQuote && validUntil ? (
              <section>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Validité
                </h2>
                <p className="mt-1 leading-relaxed text-neutral-700">
                  Devis valable jusqu’au {validUntil}.
                </p>
              </section>
            ) : null}
            {notes ? (
              <section>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Notes
                </h2>
                <p className="mt-1 whitespace-pre-line leading-relaxed text-neutral-700">
                  {notes}
                </p>
              </section>
            ) : null}
            {!isQuote ? (
              <section>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Mentions légales
                </h2>
                <ul className="mt-1 list-disc space-y-1 pl-4 leading-relaxed text-neutral-700">
                  {franchiseMention ? <li>{franchiseMention}</li> : null}
                  {reverseChargeMention ? (
                    <li>{reverseChargeMention}</li>
                  ) : null}
                  <li>{escompteLine}</li>
                  <li>{penaltyText}</li>
                  <li>{recoveryText}</li>
                </ul>
              </section>
            ) : franchiseMention || reverseChargeMention ? (
              <section>
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Mentions légales
                </h2>
                <ul className="mt-1 list-disc space-y-1 pl-4 leading-relaxed text-neutral-700">
                  {franchiseMention ? <li>{franchiseMention}</li> : null}
                  {reverseChargeMention ? (
                    <li>{reverseChargeMention}</li>
                  ) : null}
                </ul>
              </section>
            ) : null}
            {isQuote ? (
              <section className="max-w-xs pt-2">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
                  Signature du client
                </h2>
                <p className="mt-1 text-xs text-neutral-500">Bon pour accord</p>
                <div className="mt-10 border-b border-neutral-400" aria-hidden="true" />
              </section>
            ) : null}
          </div>

          <div className="w-full max-w-sm border border-neutral-300 text-sm">
            <div className="space-y-1.5 px-4 py-3">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-neutral-600">Sous-total HT</span>
                <span className="font-medium">{money(subtotalHT)}</span>
              </div>
              {discount > 0 ? (
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-neutral-600">Remise</span>
                  <span className="font-medium">−{money(discount)}</span>
                </div>
              ) : null}
              {showVatBreakdown ? (
                vatRates.map(([rate, amt]) => (
                  <div
                    key={rate}
                    className="flex items-baseline justify-between gap-4"
                  >
                    <span className="text-neutral-600">
                      TVA {formatRate(rate)} %
                    </span>
                    <span className="font-medium">{money(amt)}</span>
                  </div>
                ))
              ) : vatTotal > 0 || (hasLines && vatRates.length === 1) ? (
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-neutral-600">
                    {singleRate !== undefined
                      ? `TVA ${formatRate(singleRate)} %`
                      : "TVA"}
                  </span>
                  <span className="font-medium">{money(vatTotal)}</span>
                </div>
              ) : null}
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-neutral-300 bg-neutral-100 px-4 py-3">
              <span className="font-bold">Total TTC</span>
              <span className="text-lg font-extrabold">{money(totalTTC)}</span>
            </div>
            {!isQuote ? (
              <div className="border-t border-neutral-300">
                {hasTotalPaid && totalPaid > 0 ? (
                  <div className="flex items-baseline justify-between gap-4 px-4 py-2.5">
                    <span className="text-neutral-600">Acompte reçu</span>
                    <span className="font-medium">−{money(totalPaid)}</span>
                  </div>
                ) : null}
                <div className="flex items-baseline justify-between gap-4 bg-neutral-900 px-4 py-3 text-white">
                  <span className="font-bold">Reste dû</span>
                  <span className="text-lg font-extrabold">{money(amountDue)}</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <footer className="mt-10 border-t border-neutral-200 pt-3 text-xs leading-relaxed text-neutral-500">
          <p>
            {isQuote ? "Devis" : "Facture"} généré(e) par Application Comptable
            {sellerVat ? ` — TVA intracommunautaire émetteur : ${sellerVat}` : ""}
            {sellerSiret ? ` — SIRET : ${sellerSiret}` : ""}.
          </p>
          <p>Montants exprimés en {currency}.</p>
        </footer>
      </article>
    </>
  );
}
