"""Unit tests for the pure calculations of roadmap_service."""

from __future__ import annotations

from datetime import date
from decimal import Decimal

import pytest

from app.services.roadmap_service import (
    FEC_HEADER,
    _add_months,
    _fec_amount,
    _fec_clean,
    _fec_date,
    _money,
    _strip_accents,
    add_interval,
    budget_alert_level,
    build_fec_lines_from_invoices,
    build_fec_lines_from_transactions,
    categoriser,
    compare_budgets,
    compute_bfr,
    compute_ca3,
    dec,
    detect_anomalies,
    estimate_deductible_vat,
    format_fec,
    nearest_vat_rate,
    next_run_date,
    penalty_amount,
    penalty_rate,
    project_cashflow,
    recurring_occurrences,
    relance_level,
    validate_fec_balance,
)


class TestDecAndMoneyHelpers:
    def test_dec_none_uses_default(self):
        assert dec(None) == Decimal("0")
        assert dec(None, default="7.5") == Decimal("7.5")

    def test_dec_invalid_uses_default(self):
        assert dec("not-a-number") == Decimal("0")
        assert dec("not-a-number", default="3") == Decimal("3")

    def test_dec_parses_strings_ints_and_decimals(self):
        assert dec("12.30") == Decimal("12.30")
        assert dec(5) == Decimal("5")
        assert dec(Decimal("2.5")) == Decimal("2.5")

    def test_money_rounds_to_cents(self):
        assert _money("10.004") == 10.0
        assert _money("10.006") == 10.01
        assert _money(12) == 12.0

    def test_money_invalid_is_zero(self):
        assert _money(None) == 0.0
        assert _money("abc") == 0.0

    def test_strip_accents(self):
        assert _strip_accents("Électricité café") == "Electricite cafe"
        assert _strip_accents("deja vu") == "deja vu"

    def test_strip_accents_none_and_empty(self):
        assert _strip_accents(None) == ""
        assert _strip_accents("") == ""


class TestNearestVatRate:
    @pytest.mark.parametrize(
        "tax_amount,base_ht,expected",
        [
            (20, 100, 20.0),
            (10, 100, 10.0),
            (5.5, 100, 5.5),
            (2.1, 100, 2.1),
            (0, 100, 0.0),
            (19, 100, 20.0),
            (21, 100, 20.0),
            (5, 100, 5.5),
        ],
    )
    def test_snaps_to_official_rate(self, tax_amount, base_ht, expected):
        assert nearest_vat_rate(tax_amount, base_ht) == expected

    def test_zero_base_returns_zero(self):
        assert nearest_vat_rate(20, 0) == 0.0
        assert nearest_vat_rate(20, None) == 0.0

    def test_credit_note_keeps_original_rate(self):
        assert nearest_vat_rate(-20, -100) == 20.0
        assert nearest_vat_rate(20, -100) == 20.0


class TestComputeCa3:
    def test_groups_invoices_by_rate_and_deducts_vat(self):
        invoices = [
            {"subtotal": 100, "tax_amount": 20},
            {"subtotal": 200, "tax_amount": 11},
            {"subtotal": 50, "tax_amount": 0},
        ]
        result = compute_ca3(invoices, Decimal("11"), periode="2026-01")

        assert result["periode"] == "2026-01"
        assert result["total_base_ht"] == 350.0
        assert result["tva_collectee"] == 31.0
        assert result["tva_deductible_estimee"] == 11.0
        assert result["tva_a_payer"] == 20.0
        assert result["credit_tva"] == 0.0
        assert [line["code"] for line in result["lignes_par_taux"]] == [
            "EXONERE",
            "5.5",
            "20",
        ]
        assert result["lignes_par_taux"][2]["nb_factures"] == 1
        assert result["lignes_par_taux"][2]["base_ht"] == 100.0

    def test_empty_invoices_with_deductible_gives_credit(self):
        result = compute_ca3([], 10, periode="2026-02")
        assert result["lignes_par_taux"] == []
        assert result["total_base_ht"] == 0.0
        assert result["tva_collectee"] == 0.0
        assert result["tva_a_payer"] == -10.0
        assert result["credit_tva"] == 10.0

    def test_none_invoices(self):
        result = compute_ca3(None, 0)
        assert result["lignes_par_taux"] == []
        assert result["tva_a_payer"] == 0.0

    def test_credit_note_reduces_collected_vat(self):
        invoices = [
            {"subtotal": 100, "tax_amount": 20},
            {"subtotal": -100, "tax_amount": -20},
        ]
        result = compute_ca3(invoices, 0)
        assert result["total_base_ht"] == 0.0
        assert result["tva_collectee"] == 0.0
        assert result["lignes_par_taux"][0]["code"] == "20"
        assert result["lignes_par_taux"][0]["nb_factures"] == 2


class TestEstimateDeductibleVat:
    def test_ttc_amount_at_20_percent(self):
        result = estimate_deductible_vat([{"amount": 120}])
        assert result == Decimal("20.00")

    def test_custom_rate(self):
        result = estimate_deductible_vat([{"amount": 110}], default_rate=10.0)
        assert result == Decimal("10.00")

    def test_credit_direction_is_negative(self):
        result = estimate_deductible_vat([{"amount": 120, "direction": "credit"}])
        assert result == Decimal("-20.00")

    def test_sums_transactions(self):
        result = estimate_deductible_vat([{"amount": 120}, {"amount": 60}])
        assert result == Decimal("30.00")

    def test_empty_and_none(self):
        assert estimate_deductible_vat([]) == Decimal("0.00")
        assert estimate_deductible_vat(None) == Decimal("0.00")


class TestFecHelpers:
    def test_fec_date(self):
        assert _fec_date(None) == ""
        assert _fec_date(date(2026, 12, 31)) == "20261231"
        assert _fec_date("2026-12-31") == "20261231"
        assert _fec_date("bad") == ""

    def test_fec_amount_uses_french_comma(self):
        assert _fec_amount("12.5") == "12,50"
        assert _fec_amount(0) == "0,00"
        assert _fec_amount("100") == "100,00"

    def test_fec_clean_removes_separators(self):
        assert _fec_clean("a;b\nc\rd") == "a b c d"
        assert _fec_clean(None) == ""
        assert ";" not in _fec_clean("x;y;z")


class TestBuildFecLinesFromTransactions:
    def test_credit_defaults_to_sales_account(self):
        transactions = [
            {
                "id": "tx1",
                "amount": 100,
                "direction": "credit",
                "transaction_date": date(2026, 1, 15),
                "label": "Vente",
            }
        ]
        lignes, warnings = build_fec_lines_from_transactions(transactions)

        assert warnings == []
        assert len(lignes) == 2
        assert lignes[0]["CompteNum"] == "512000"
        assert lignes[0]["Debit"] == "100,00"
        assert lignes[0]["Credit"] == "0,00"
        assert lignes[1]["CompteNum"] == "707000"
        assert lignes[1]["Debit"] == "0,00"
        assert lignes[1]["Credit"] == "100,00"
        assert lignes[0]["EcritureDate"] == "20260115"
        assert lignes[0]["EcritureNum"] == lignes[1]["EcritureNum"] == "1"
        assert validate_fec_balance(lignes) == []

    def test_debit_defaults_to_purchases_account(self):
        transactions = [
            {"amount": 50, "direction": "debit", "transaction_date": "2026-02-03"}
        ]
        lignes, warnings = build_fec_lines_from_transactions(transactions)

        assert warnings == []
        assert lignes[0]["CompteNum"] == "606000"
        assert lignes[0]["Debit"] == "50,00"
        assert lignes[1]["CompteNum"] == "512000"
        assert lignes[1]["Credit"] == "50,00"
        assert lignes[0]["EcritureDate"] == "20260203"

    def test_explicit_category_and_bank_account_are_used(self):
        transactions = [
            {
                "amount": 800,
                "direction": "debit",
                "category_code": "613200",
                "category_name": "Locations",
                "account_number": "512100",
                "account_name": "Compte association",
            }
        ]
        lignes, _warnings = build_fec_lines_from_transactions(transactions)
        assert lignes[0]["CompteNum"] == "613200"
        assert lignes[0]["CompteLib"] == "Locations"
        assert lignes[1]["CompteNum"] == "512100"
        assert lignes[1]["CompteLib"] == "Compte association"

    def test_zero_amount_is_skipped(self):
        lignes, warnings = build_fec_lines_from_transactions([{"amount": 0}])
        assert lignes == []
        assert warnings == []

    def test_empty_and_none(self):
        assert build_fec_lines_from_transactions([]) == ([], [])
        assert build_fec_lines_from_transactions(None) == ([], [])


class TestBuildFecLinesFromInvoices:
    def _invoice(self, **overrides):
        invoice = {
            "invoice_number": "F2026-001",
            "subtotal": 100,
            "tax_amount": 20,
            "total": 120,
            "issue_date": date(2026, 1, 10),
            "customer_name": "Dupont",
        }
        invoice.update(overrides)
        return invoice

    def test_balanced_sale_entry(self):
        lignes, warnings = build_fec_lines_from_invoices([self._invoice()])

        assert warnings == []
        assert [line["CompteNum"] for line in lignes] == [
            "411000",
            "707000",
            "445710",
        ]
        assert lignes[0]["Debit"] == "120,00"
        assert lignes[1]["Credit"] == "100,00"
        assert lignes[2]["Credit"] == "20,00"
        assert all(line["JournalCode"] == "VE" for line in lignes)
        assert validate_fec_balance(lignes) == []

    def test_missing_total_is_recomputed(self):
        invoice = self._invoice()
        del invoice["total"]
        lignes, warnings = build_fec_lines_from_invoices([invoice])
        assert warnings == []
        assert lignes[0]["Debit"] == "120,00"

    def test_no_tax_means_no_vat_line(self):
        lignes, _warnings = build_fec_lines_from_invoices(
            [self._invoice(tax_amount=0, total=100)]
        )
        assert [line["CompteNum"] for line in lignes] == ["411000", "707000"]

    def test_credit_note_reverses_entry(self):
        lignes, warnings = build_fec_lines_from_invoices(
            [self._invoice(subtotal=-100, tax_amount=-20, total=-120)]
        )
        assert warnings == []
        assert lignes[0]["Debit"] == "0,00"
        assert lignes[0]["Credit"] == "120,00"
        assert lignes[1]["Debit"] == "100,00"
        assert lignes[2]["Debit"] == "20,00"
        assert validate_fec_balance(lignes) == []

    def test_unbalanced_invoice_is_skipped_with_warning(self):
        lignes, warnings = build_fec_lines_from_invoices([self._invoice(total=999)])
        assert lignes == []
        assert len(warnings) == 1
        assert "F2026-001" in warnings[0]

    def test_zero_invoice_is_skipped_without_warning(self):
        lignes, warnings = build_fec_lines_from_invoices(
            [self._invoice(subtotal=0, tax_amount=0, total=0)]
        )
        assert lignes == []
        assert warnings == []

    def test_empty_and_none(self):
        assert build_fec_lines_from_invoices([]) == ([], [])
        assert build_fec_lines_from_invoices(None) == ([], [])


class TestFormatAndValidateFec:
    def test_format_fec_header_and_crlf(self):
        lignes, _warnings = build_fec_lines_from_invoices(
            [
                {
                    "invoice_number": "F1",
                    "subtotal": 100,
                    "tax_amount": 20,
                    "total": 120,
                    "issue_date": date(2026, 1, 10),
                }
            ]
        )
        text = format_fec(lignes)
        assert text.startswith(FEC_HEADER + "\r\n")
        assert text.endswith("\r\n")
        assert "120,00" in text
        assert "411000" in text
        assert len(text.strip().split("\r\n")) == 4

    def test_format_fec_empty(self):
        assert format_fec([]) == FEC_HEADER + "\r\n"
        assert format_fec(None) == FEC_HEADER + "\r\n"

    def test_validate_fec_balance_flags_unbalanced(self):
        lignes = [
            {"EcritureNum": "1", "Debit": "10,00", "Credit": "10,00"},
            {"EcritureNum": "2", "Debit": "10,00", "Credit": "5,00"},
            {"EcritureNum": "2", "Debit": "0,00", "Credit": "1,00"},
        ]
        assert validate_fec_balance(lignes) == ["2"]

    def test_validate_fec_balance_empty(self):
        assert validate_fec_balance([]) == []
        assert validate_fec_balance(None) == []


class TestCategoriser:
    def test_electricity_keyword(self):
        result = categoriser("Facture EDF électricité", -54.32)
        assert result["compte"] == "606100"
        assert result["classe"] == "6"
        assert result["confiance"] == 92
        assert result["description"] == "Facture EDF électricité"

    def test_rent_keyword_is_highly_confident(self):
        result = categoriser("Loyer du bureau", -800)
        assert result["compte"] == "613200"
        assert result["confiance"] == 95

    def test_telecom_keyword(self):
        result = categoriser("Facture Orange Telecom", -45)
        assert result["compte"] == "626000"
        assert result["confiance"] == 92

    def test_insurance_keyword(self):
        result = categoriser("Assurance RC Pro AXA", -200)
        assert result["compte"] == "616000"
        assert result["confiance"] == 90

    def test_client_payment(self):
        result = categoriser("Paiement recu du client Martin", 1200)
        assert result["compte"] == "411000"
        assert result["classe"] == "4"

    def test_accent_and_case_insensitive(self):
        result = categoriser("ÉLECTRICITÉ", -10)
        assert result["compte"] == "606100"

    def test_unknown_credit_falls_back_to_bank(self):
        result = categoriser("Virement mystere", 500)
        assert result["compte"] == "512000"
        assert result["confiance"] == 30
        assert result["alternatives"][0]["compte"] == "706000"

    def test_unknown_debit_falls_back_to_purchases(self):
        result = categoriser("Paiement divers", -10)
        assert result["compte"] == "606000"
        assert result["confiance"] == 30
        assert result["alternatives"][0]["compte"] == "604000"

    def test_unknown_zero_and_none(self):
        assert categoriser("Divers", 0)["compte"] == "606000"
        result = categoriser(None, -10)
        assert result["compte"] == "606000"
        assert result["description"] is None


class TestRelanceAndPenalties:
    @pytest.mark.parametrize(
        "jours,expected_level,expected_label",
        [
            (0, 0, "En attente (J+1 a J+6)"),
            (6, 0, "En attente (J+1 a J+6)"),
            (7, 1, "Relance polie"),
            (20, 1, "Relance polie"),
            (21, 2, "Relance formelle"),
            (44, 2, "Relance formelle"),
            (45, 3, "Mise en demeure"),
            (100, 3, "Mise en demeure"),
        ],
    )
    def test_relance_level_thresholds(self, jours, expected_level, expected_label):
        level, label = relance_level(jours)
        assert level == expected_level
        assert label == expected_label

    def test_relance_negative_days(self):
        level, _label = relance_level(-3)
        assert level == 0

    def test_penalty_rate_is_max_bce_plus_10_or_triple_legal(self):
        assert penalty_rate(4.0, 4.0) == 14.0
        assert penalty_rate(3.0, 3.0) == 13.0
        assert penalty_rate(0.0, 10.0) == 30.0

    def test_penalty_amount_full_year(self):
        taux, montant = penalty_amount(1000, 365, 4.0, 4.0)
        assert taux == 14.0
        assert montant == Decimal("140.00")

    def test_penalty_amount_partial_period(self):
        _taux, montant = penalty_amount(1000, 182, 4.0, 4.0)
        assert montant == Decimal("69.81")

    def test_penalty_amount_no_delay_or_no_balance(self):
        taux, montant = penalty_amount(1000, 0, 4.0, 4.0)
        assert taux == 14.0
        assert montant == Decimal("0.00")
        assert penalty_amount(0, 30, 4.0, 4.0)[1] == Decimal("0.00")
        assert penalty_amount(1000, -5, 4.0, 4.0)[1] == Decimal("0.00")


class TestBudgets:
    @pytest.mark.parametrize(
        "pourcentage,expected",
        [
            (None, "indetermine"),
            (0, "ok"),
            (79.9, "ok"),
            (80, "vigilance"),
            (99.9, "vigilance"),
            (100, "depassement"),
            (119.9, "depassement"),
            (120, "critique"),
            (250, "critique"),
        ],
    )
    def test_budget_alert_level(self, pourcentage, expected):
        assert budget_alert_level(pourcentage) == expected

    def test_compare_budgets_with_and_without_budget(self):
        reel = {"Alimentaire": Decimal("80"), "Divers": Decimal("10")}
        budgets = {"Alimentaire": Decimal("100")}
        lignes = compare_budgets(reel, budgets)

        assert [line["categorie"] for line in lignes] == ["Alimentaire", "Divers"]
        assert lignes[0]["budget_prevu"] == 100.0
        assert lignes[0]["reel"] == 80.0
        assert lignes[0]["reste"] == 20.0
        assert lignes[0]["pourcentage_consomme"] == 80.0
        assert lignes[0]["alerte"] == "vigilance"
        assert lignes[1]["budget_prevu"] is None
        assert lignes[1]["reste"] is None
        assert lignes[1]["pourcentage_consomme"] is None
        assert lignes[1]["alerte"] == "indetermine"

    def test_compare_budgets_over_budget_is_critical(self):
        lignes = compare_budgets({"Food": 150}, {"Food": 100})
        assert lignes[0]["pourcentage_consomme"] == 150.0
        assert lignes[0]["alerte"] == "critique"
        assert lignes[0]["reste"] == -50.0

    def test_compare_budgets_zero_budget_has_no_percentage(self):
        lignes = compare_budgets({"Food": 10}, {"Food": 0})
        assert lignes[0]["budget_prevu"] == 0.0
        assert lignes[0]["pourcentage_consomme"] is None
        assert lignes[0]["alerte"] == "indetermine"
        assert lignes[0]["reste"] == -10.0

    def test_compare_budgets_empty(self):
        assert compare_budgets({}, {}) == []
        assert compare_budgets(None, None) == []


class TestDetectAnomalies:
    def test_flags_amount_above_three_times_category_average(self):
        transactions = [
            {"id": 1, "category_name": "Fournitures", "amount": 10, "label": "petit"},
            {"id": 2, "category_name": "Fournitures", "amount": 10, "label": "petit"},
            {"id": 3, "category_name": "Fournitures", "amount": 10, "label": "petit"},
            {"id": 4, "category_name": "Fournitures", "amount": 1000, "label": "gros"},
        ]
        anomalies = detect_anomalies(transactions)

        assert len(anomalies) == 1
        assert anomalies[0]["transaction_id"] == "4"
        assert anomalies[0]["categorie"] == "Fournitures"
        assert anomalies[0]["montant"] == 1000.0
        assert anomalies[0]["moyenne_categorie"] == 257.5
        assert anomalies[0]["multiple"] == 3.9

    def test_category_with_fewer_than_three_lines_is_ignored(self):
        transactions = [
            {"id": 1, "category_name": "Divers", "amount": 10},
            {"id": 2, "category_name": "Divers", "amount": 10000},
        ]
        assert detect_anomalies(transactions) == []

    def test_uniform_amounts_have_no_anomaly(self):
        transactions = [
            {"id": i, "category_name": "Divers", "amount": 10} for i in range(4)
        ]
        assert detect_anomalies(transactions) == []

    def test_missing_category_fallback(self):
        transactions = [
            {"id": 1, "amount": 10},
            {"id": 2, "amount": 10},
            {"id": 3, "amount": 10},
            {"id": 4, "amount": 1000},
        ]
        anomalies = detect_anomalies(transactions)
        assert anomalies[0]["categorie"] == "Sans categorie"

    def test_empty_and_none(self):
        assert detect_anomalies([]) == []
        assert detect_anomalies(None) == []


class TestAddIntervalAndAddMonths:
    def test_daily_weekly_biweekly(self):
        start = date(2026, 1, 15)
        assert add_interval(start, "daily", 1) == date(2026, 1, 16)
        assert add_interval(start, "weekly", 1) == date(2026, 1, 22)
        assert add_interval(start, "biweekly", 1) == date(2026, 1, 29)

    def test_monthly_quarterly_yearly(self):
        start = date(2026, 1, 15)
        assert add_interval(start, "monthly", 1) == date(2026, 2, 15)
        assert add_interval(start, "quarterly", 1) == date(2026, 4, 15)
        assert add_interval(start, "yearly", 1) == date(2027, 1, 15)

    def test_unknown_frequency_defaults_to_monthly(self):
        assert add_interval(date(2026, 1, 15), "unknown", 1) == date(2026, 2, 15)

    def test_interval_count_and_clamp_to_one(self):
        start = date(2026, 1, 15)
        assert add_interval(start, "monthly", 2) == date(2026, 3, 15)
        assert add_interval(start, "daily", 0) == date(2026, 1, 16)
        assert add_interval(start, "weekly") == date(2026, 1, 22)

    def test_add_months_clamps_to_month_end(self):
        assert _add_months(date(2026, 1, 31), 1) == date(2026, 2, 28)
        assert _add_months(date(2024, 1, 31), 1) == date(2024, 2, 29)
        assert _add_months(date(2026, 3, 31), -1) == date(2026, 2, 28)

    def test_add_months_year_rollover(self):
        assert _add_months(date(2026, 12, 15), 1) == date(2027, 1, 15)
        assert _add_months(date(2026, 1, 15), 12) == date(2027, 1, 15)


class TestRecurringOccurrences:
    def test_monthly_occurrences_until_horizon(self):
        result = recurring_occurrences(
            date(2026, 1, 15), "monthly", 1, date(2026, 3, 15)
        )
        assert result == [date(2026, 1, 15), date(2026, 2, 15), date(2026, 3, 15)]

    def test_daily_occurrences(self):
        result = recurring_occurrences(
            date(2026, 1, 1), "daily", 2, date(2026, 1, 7)
        )
        assert result == [date(2026, 1, 1), date(2026, 1, 3), date(2026, 1, 5), date(2026, 1, 7)]

    def test_end_date_stops_occurrences(self):
        result = recurring_occurrences(
            date(2026, 1, 15),
            "monthly",
            1,
            date(2026, 6, 15),
            end_date=date(2026, 2, 1),
        )
        assert result == [date(2026, 1, 15)]

    def test_max_occurrences_and_already_done(self):
        result = recurring_occurrences(
            date(2026, 1, 15),
            "monthly",
            1,
            date(2026, 6, 15),
            max_occurrences=3,
            already_done=2,
        )
        assert result == [date(2026, 1, 15)]

    def test_max_occurrences_zero_returns_nothing(self):
        result = recurring_occurrences(
            date(2026, 1, 15), "monthly", 1, date(2026, 6, 15), max_occurrences=0
        )
        assert result == []

    def test_start_after_horizon_returns_nothing(self):
        result = recurring_occurrences(
            date(2026, 6, 15), "monthly", 1, date(2026, 1, 15)
        )
        assert result == []

    def test_occurrences_are_capped(self):
        result = recurring_occurrences(
            date(2026, 1, 1), "daily", 1, date(2027, 12, 31)
        )
        assert len(result) == 366

    def test_next_run_date_delegates_to_add_interval(self):
        start = date(2026, 1, 15)
        assert next_run_date(start, "weekly", 2) == add_interval(start, "weekly", 2)
        assert next_run_date(start, "monthly", 1) == date(2026, 2, 15)


class TestProjectCashflow:
    def test_scenarios_apply_twenty_percent_on_receipts(self):
        today = date(2026, 1, 1)
        factures = [
            {"due_date": date(2026, 1, 10), "reste": 100},
            {"due_date": date(2026, 3, 1), "reste": 50},
        ]
        result = project_cashflow(1000, factures, [], 300, horizons=(30,), today=today)

        assert result["solde_actuel"] == 1000.0
        assert result["moyenne_sortie_mensuelle"] == 300.0
        assert result["realiste"][0]["encaissements_prevus"] == 100.0
        assert result["realiste"][0]["decaissements_prevus"] == 300.0
        assert result["realiste"][0]["solde_projete"] == 800.0
        assert result["realiste"][0]["date_cible"] == "2026-01-31"
        assert result["pessimiste"][0]["encaissements_prevus"] == 80.0
        assert result["pessimiste"][0]["solde_projete"] == 780.0
        assert result["optimiste"][0]["encaissements_prevus"] == 120.0
        assert result["optimiste"][0]["solde_projete"] == 820.0

    def test_recurring_expenses_can_dominate_history(self):
        today = date(2026, 1, 1)
        recurrents = [
            {
                "amount": 60,
                "frequency": "monthly",
                "interval_count": 1,
                "next_run_date": date(2026, 1, 15),
                "end_date": None,
            }
        ]
        result = project_cashflow(1000, [], recurrents, 0, horizons=(30,), today=today)
        assert result["realiste"][0]["decaissements_prevus"] == 60.0
        assert result["realiste"][0]["solde_projete"] == 940.0

    def test_string_dates_are_parsed(self):
        today = date(2026, 1, 1)
        factures = [{"due_date": "2026-01-10", "reste": 100}]
        result = project_cashflow(0, factures, [], 0, horizons=(30,), today=today)
        assert result["realiste"][0]["encaissements_prevus"] == 100.0

    def test_invalid_due_date_is_skipped(self):
        today = date(2026, 1, 1)
        factures = [{"due_date": "not-a-date", "reste": 100}]
        result = project_cashflow(0, factures, [], 0, horizons=(30,), today=today)
        assert result["realiste"][0]["encaissements_prevus"] == 0.0


class TestComputeBfr:
    def test_bfr_formula(self):
        result = compute_bfr(500, 200, 100)
        assert result["creances_clients"] == 500.0
        assert result["dettes_fournisseurs"] == 200.0
        assert result["stocks"] == 100.0
        assert result["bfr"] == 400.0

    def test_bfr_default_stocks_zero(self):
        result = compute_bfr("500", "200")
        assert result["stocks"] == 0.0
        assert result["bfr"] == 300.0

    def test_bfr_can_be_negative(self):
        result = compute_bfr(100, 500)
        assert result["bfr"] == -400.0
