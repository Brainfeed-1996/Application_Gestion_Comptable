"""Unit tests for the pure helpers of balance_sheet_service (no DB)."""

from __future__ import annotations

import asyncio
import copy
from types import SimpleNamespace
from uuid import uuid4

import pytest

from app.services.balance_sheet_service import (
    BalanceSheetCalculationService,
    BalanceSheetTemplateService,
)


def _calculation_service() -> BalanceSheetCalculationService:
    return BalanceSheetCalculationService(db=None, org_id=uuid4())


def _template_service() -> BalanceSheetTemplateService:
    return BalanceSheetTemplateService(db=None, org_id=uuid4())


class TestCategoryConstants:
    def test_actif_categories(self):
        service = _calculation_service()
        assert "512" in service.ACTIF_CATEGORIES["tresorerie"]
        assert "411" in service.ACTIF_CATEGORIES["creances"]
        assert "21" in service.ACTIF_CATEGORIES["immobilisations"]

    def test_passif_and_equite_categories(self):
        service = _calculation_service()
        assert "401" in service.PASSIF_CATEGORIES["dettes_fournisseurs"]
        assert "164" in service.PASSIF_CATEGORIES["emprunts"]
        assert "101" in service.EQUITE_CATEGORIES["capital"]
        assert "12" in service.EQUITE_CATEGORIES["resultat"]

    @pytest.mark.parametrize(
        "business_type,expected_min",
        [("SA", 37000), ("SARL", 1), ("EI", 0), ("ASSOCIATION", 0)],
    )
    def test_business_type_capital_minimums(self, business_type, expected_min):
        defaults = BalanceSheetTemplateService.BUSINESS_TYPE_DEFAULTS
        assert defaults[business_type]["capital_min"] == expected_min


class TestGetActifCategory:
    @pytest.mark.parametrize(
        "account_code,expected",
        [
            ("512000", "tresorerie"),
            ("513000", "tresorerie"),
            ("411000", "creances"),
            ("445660", "creances"),
            ("310000", "stocks"),
            ("215000", "immobilisations"),
            ("205000", "immobilisations"),
            ("999000", None),
            ("101000", None),
        ],
    )
    def test_actif_prefix_mapping(self, account_code, expected):
        service = _calculation_service()
        assert service._get_actif_category(account_code) == expected


class TestGetPassifCategory:
    @pytest.mark.parametrize(
        "account_code,expected",
        [
            ("401000", "dettes_fournisseurs"),
            ("408100", "dettes_fournisseurs"),
            ("164000", "emprunts"),
            ("431000", "dettes_fiscales"),
            ("445510", "dettes_fiscales"),
            ("151000", "provisions"),
            ("154000", "provisions"),
            ("999000", None),
            ("512000", None),
        ],
    )
    def test_passif_prefix_mapping(self, account_code, expected):
        service = _calculation_service()
        assert service._get_passif_category(account_code) == expected


class TestGetEquiteCategory:
    @pytest.mark.parametrize(
        "account_code,expected",
        [
            ("101000", "capital"),
            ("106000", "capital"),
            ("110000", "reserves"),
            ("120000", "resultat"),
            ("130000", "subventions"),
            ("999000", None),
            ("512000", None),
        ],
    )
    def test_equite_prefix_mapping(self, account_code, expected):
        service = _calculation_service()
        assert service._get_equite_category(account_code) == expected


class TestAdaptStructureForBusinessType:
    def test_no_removal_returns_same_structure(self):
        service = _template_service()
        structure = {"assets": {}, "liabilities": {}}
        assert service._adapt_structure_for_business_type(structure, "SARL") is structure
        assert service._adapt_structure_for_business_type(structure, "UNKNOWN") is structure

    def test_ei_removes_capital_accounts_without_mutating_original(self):
        service = _template_service()
        structure = copy.deepcopy(BalanceSheetTemplateService.DEFAULT_PCG_STRUCTURE)

        adapted = service._adapt_structure_for_business_type(structure, "EI")

        adapted_codes = {
            account["code"]
            for side in adapted.values()
            for category in side["categories"]
            for account in category["accounts"]
        }
        assert "101" not in adapted_codes
        assert "106" not in adapted_codes
        assert "11" in adapted_codes
        assert "20" in adapted_codes

        original_codes = {
            account["code"]
            for side in structure.values()
            for category in side["categories"]
            for account in category["accounts"]
        }
        assert "101" in original_codes
        assert "106" in original_codes

    def test_association_removes_capital_accounts(self):
        service = _template_service()
        structure = copy.deepcopy(BalanceSheetTemplateService.DEFAULT_PCG_STRUCTURE)
        adapted = service._adapt_structure_for_business_type(structure, "ASSOCIATION")
        adapted_codes = {
            account["code"]
            for side in adapted.values()
            for category in side["categories"]
            for account in category["accounts"]
        }
        assert "101" not in adapted_codes
        assert "106" not in adapted_codes


class TestCalculateTotals:
    def _calculate(self, data):
        service = _template_service()
        return asyncio.run(service.calculate_totals(data))

    def test_balanced_quick_totals(self):
        result = self._calculate(
            {
                "quick": {
                    "tresorerie": 100,
                    "creances": 50,
                    "stocks": 20,
                    "immobilisations": 30,
                    "capital": 100,
                    "reserves": 20,
                    "resultat": 10,
                    "dettes_fournisseurs": 30,
                    "emprunts": 30,
                    "dettes_fiscales": 10,
                }
            }
        )
        assert result["total_actif"] == 200.0
        assert result["capitaux_propres"] == 130.0
        assert result["total_dettes"] == 70.0
        assert result["total_passif"] == 200.0
        assert result["difference"] == 0.0
        assert result["equilibre"] is True
        assert result["breakdown"]["actif"]["tresorerie"] == 100.0
        assert result["breakdown"]["capitaux_propres"]["capital"] == 100.0

    def test_empty_input_is_balanced_zero(self):
        result = self._calculate({})
        assert result["total_actif"] == 0.0
        assert result["total_passif"] == 0.0
        assert result["difference"] == 0.0
        assert result["equilibre"] is True

    def test_unbalanced_totals(self):
        result = self._calculate(
            {"quick": {"tresorerie": 100, "capital": 40}}
        )
        assert result["total_actif"] == 100.0
        assert result["total_passif"] == 40.0
        assert result["difference"] == 60.0
        assert result["equilibre"] is False

    def test_detailed_fallback(self):
        result = self._calculate(
            {"detailed": {"512": 10, "411": 5, "101": 15}}
        )
        assert result["breakdown"]["actif"]["tresorerie"] == 10.0
        assert result["breakdown"]["actif"]["creances"] == 5.0
        assert result["total_actif"] == 15.0
        assert result["capitaux_propres"] == 15.0
        assert result["equilibre"] is True

    def test_quick_value_takes_precedence_over_detailed(self):
        result = self._calculate(
            {
                "quick": {"tresorerie": 0, "capital": 0},
                "detailed": {"512": 999, "101": 999},
            }
        )
        assert result["breakdown"]["actif"]["tresorerie"] == 0.0
        assert result["breakdown"]["capitaux_propres"]["capital"] == 0.0

    def test_calculate_totals_from_items(self):
        service = _template_service()
        items = [
            SimpleNamespace(category="actif", account_code="512100", amount=100),
            SimpleNamespace(category="passif", account_code="401000", amount=70),
            SimpleNamespace(category="capitaux_propres", account_code="101000", amount=30),
        ]
        result = asyncio.run(service.calculate_totals({}, items=items))
        assert result["total_actif"] == 100.0
        assert result["total_dettes"] == 70.0
        assert result["capitaux_propres"] == 30.0
        assert result["total_passif"] == 100.0
        assert result["equilibre"] is True
        assert result["breakdown"]["actif"]["tresorerie"] == 100.0
        assert result["breakdown"]["passif"]["dettes_fournisseurs"] == 70.0
        assert result["breakdown"]["capitaux_propres"]["capital"] == 30.0
