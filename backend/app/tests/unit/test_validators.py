"""Unit tests for the pure validators of app.core.validators."""

from __future__ import annotations

from types import SimpleNamespace

import pytest

from app.core.validators import (
    _validate_iban_checksum,
    _validate_luhn,
    sanitize_input,
    validate_email,
    validate_iban,
    validate_rbac_permissions,
    validate_siret,
    validate_vat,
)

VALID_SIRET = "73282932000074"
VALID_IBAN = "FR1420041010050500013M02606"


class TestValidateEmail:
    @pytest.mark.parametrize(
        "email",
        [
            "user@example.com",
            "first.last+tag@sub.domain.fr",
            "a@b.co",
            "UPPER@EXAMPLE.COM",
        ],
    )
    def test_valid_emails(self, email):
        assert validate_email(email) is True

    @pytest.mark.parametrize(
        "email",
        [
            "",
            "not-an-email",
            "missing-tld@example",
            "double@@example.com",
            "spaces in@example.com",
            "trailing@example.com ",
            "@example.com",
            "user@.com",
        ],
    )
    def test_invalid_emails(self, email):
        assert validate_email(email) is False

    def test_none_email(self):
        assert validate_email(None) is False

    def test_too_long_email(self):
        email = "a" * 250 + "@example.com"
        assert len(email) > 254
        assert validate_email(email) is False


class TestValidateIban:
    def test_valid_iban(self):
        assert validate_iban(VALID_IBAN) is True

    def test_valid_iban_with_spaces_and_lowercase(self):
        assert validate_iban("FR14 2004 1010 0505 0001 3M02 606") is True
        assert validate_iban(VALID_IBAN.lower()) is True

    def test_wrong_checksum(self):
        assert validate_iban("FR1420041010050500013M02607") is False

    @pytest.mark.parametrize(
        "iban",
        [
            "",
            "FR14",
            "FR1420041010050500013M0260",
            "XX1420041010050500013M02606",
            "DE89370400440532013000",
            "FR14-2004-1010-0505-0001-3M02-606",
        ],
    )
    def test_invalid_ibans(self, iban):
        assert validate_iban(iban) is False

    def test_none_iban(self):
        assert validate_iban(None) is False

    def test_iban_checksum_helper(self):
        assert _validate_iban_checksum(VALID_IBAN) is True
        assert _validate_iban_checksum("FR1420041010050500013M02607") is False


class TestValidateSiret:
    def test_valid_siret_luhn(self):
        assert validate_siret(VALID_SIRET) is True

    def test_valid_siret_with_spaces(self):
        assert validate_siret("7328 2932 0000 74") is True

    def test_invalid_luhn_check_digit(self):
        assert validate_siret("73282932000075") is False

    @pytest.mark.parametrize(
        "siret",
        [
            "",
            "7328293200007",
            "732829320000740",
            "7328293200007A",
            "7328-2932-0000-74",
        ],
    )
    def test_malformed_sirets(self, siret):
        assert validate_siret(siret) is False

    def test_none_siret(self):
        assert validate_siret(None) is False

    def test_luhn_helper(self):
        assert _validate_luhn(VALID_SIRET) is True
        assert _validate_luhn("73282932000075") is False


class TestValidateVat:
    @pytest.mark.parametrize(
        "vat",
        [
            "FR12345678901",
            "FR12",
            "FRAB1234",
            "DE123456789",
            "fr12345678901",
            "FR12 3456 78901",
        ],
    )
    def test_valid_vat_numbers(self, vat):
        assert validate_vat(vat) is True

    @pytest.mark.parametrize(
        "vat",
        [
            "",
            "FR1",
            "F123456789",
            "12345678901",
            "FR12-3456",
        ],
    )
    def test_invalid_vat_numbers(self, vat):
        assert validate_vat(vat) is False

    def test_none_vat(self):
        assert validate_vat(None) is False


class TestSanitizeInput:
    def test_strips_surrounding_whitespace(self):
        assert sanitize_input("  hello  ", 100) == "hello"

    def test_escapes_html(self):
        assert sanitize_input("<script>alert(1)</script>", 100) == (
            "&lt;script&gt;alert(1)&lt;/script&gt;"
        )

    def test_escapes_quotes(self):
        assert sanitize_input('dire "bonjour"', 100) == "dire &quot;bonjour&quot;"

    def test_truncates_to_max_length(self):
        assert sanitize_input("abcdefghij", 4) == "abcd"

    def test_truncation_applies_after_escaping(self):
        assert sanitize_input("<>test", 4) == "&lt;"

    def test_empty_none_and_whitespace(self):
        assert sanitize_input("", 100) == ""
        assert sanitize_input(None, 100) == ""
        assert sanitize_input("   ", 100) == ""


def _user(role):
    return SimpleNamespace(role=role)


class TestValidateRbacPermissions:
    def test_admin_wildcard_resource(self):
        assert validate_rbac_permissions(_user("admin"), "*", "*") is True
        assert validate_rbac_permissions(_user("admin"), "*", "delete") is True

    def test_admin_only_wildcard_resource_in_current_matrix(self):
        assert validate_rbac_permissions(_user("admin"), "invoices", "read") is False

    def test_accountant_permissions(self):
        user = _user("accountant")
        assert validate_rbac_permissions(user, "transactions", "create") is True
        assert validate_rbac_permissions(user, "transactions", "delete") is True
        assert validate_rbac_permissions(user, "reports", "export") is True
        assert validate_rbac_permissions(user, "reports", "delete") is False
        assert validate_rbac_permissions(user, "clients", "delete") is False
        assert validate_rbac_permissions(user, "clients", "update") is True
        assert validate_rbac_permissions(user, "invoices", "delete") is True
        assert validate_rbac_permissions(user, "users", "read") is False

    def test_manager_is_read_only(self):
        user = _user("manager")
        assert validate_rbac_permissions(user, "transactions", "read") is True
        assert validate_rbac_permissions(user, "transactions", "create") is False
        assert validate_rbac_permissions(user, "users", "read") is True
        assert validate_rbac_permissions(user, "reports", "export") is False

    def test_viewer_is_read_only(self):
        user = _user("viewer")
        assert validate_rbac_permissions(user, "invoices", "read") is True
        assert validate_rbac_permissions(user, "clients", "read") is True
        assert validate_rbac_permissions(user, "invoices", "update") is False
        assert validate_rbac_permissions(user, "users", "read") is False

    def test_unknown_role_has_no_permission(self):
        assert validate_rbac_permissions(_user("guest"), "invoices", "read") is False
        assert validate_rbac_permissions(_user(""), "invoices", "read") is False
        assert validate_rbac_permissions(_user(None), "invoices", "read") is False
