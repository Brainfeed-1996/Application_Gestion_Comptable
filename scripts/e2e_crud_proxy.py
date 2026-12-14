"""E2E CRUD réel via le proxy frontend (:3000) — tranche 9.

Usage :
    python scripts/e2e_crud_proxy.py [--base http://127.0.0.1:3000/api/v1]

Aucune dépendance externe (urllib stdlib). Crée des objets préfixés
« E2E tranche9 » pour être retrouvés/supprimés facilement, vérifie
chaque création par un GET de liste, et sort en code 1 si un pas échoue.
Ne doit PAS suivre les redirections hors proxy (une 307 vers :8001
est un échec explicite du pas).
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
import uuid

MARK = "E2E tranche9"
FAILURES: list[str] = []


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):  # noqa: D102
        return None


OPENER = urllib.request.build_opener(NoRedirect)


def call(base: str, method: str, path: str, payload: dict | None = None):
    url = base.rstrip("/") + path
    data = json.dumps(payload).encode() if payload is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    try:
        with OPENER.open(req, timeout=20) as resp:
            body = resp.read().decode("utf-8", "replace")
            return resp.status, body
    except urllib.error.HTTPError as exc:
        return exc.code, exc.read().decode("utf-8", "replace")


def as_list(body: str):
    data = json.loads(body)
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for key in ("data", "items", "results"):
            if isinstance(data.get(key), list):
                return data[key]
    return []


def step(name: str, ok: bool, detail: str = "") -> bool:
    print(f"{'PASS' if ok else 'FAIL'} {name} {detail}".rstrip())
    if not ok:
        FAILURES.append(name)
    return ok


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:3000/api/v1")
    args = parser.parse_args()
    base = args.base
    suffix = uuid.uuid4().hex[:8]

    status, body = call(base, "GET", "/accounts/")
    accounts = as_list(body) if status == 200 else []
    step("GET /accounts/ via proxy", status == 200 and isinstance(accounts, list), f"status={status}")
    account_id = accounts[0].get("id") if accounts else None
    if not account_id:
        status, body = call(base, "POST", "/accounts/", {"name": f"{MARK} compte {suffix}", "account_type": "bank", "currency": "EUR"})
        step("POST /accounts/ (compte E2E)", status == 201, f"status={status} {body[:160]}")
        account_id = (json.loads(body or "{}") or {}).get("id")
    step("account_id disponible", bool(account_id), str(account_id))

    status, body = call(base, "GET", "/transactions/categories")
    categories = as_list(body) if status == 200 else []
    step("GET /transactions/categories", status == 200, f"status={status} n={len(categories)}")
    category_id = categories[0].get("id") if categories else None

    status, body = call(base, "POST", "/clients/", {"name": f"{MARK} Client {suffix}", "email": f"e2e-{suffix}@example.com"})
    client_ok = status == 201 and f"e2e-{suffix}@example.com" in body
    step("POST /clients/ + email écho", client_ok, f"status={status} {body[:160]}")

    tx_payload = {
        "account_id": account_id,
        "label": f"{MARK} transaction {suffix}",
        "description": f"{MARK} transaction {suffix}",
        "amount": 12.34,
        "direction": "credit",
        "type": "credit",
        "transaction_date": "2026-12-14",
    }
    if category_id:
        tx_payload["category_id"] = category_id
    status, body = call(base, "POST", "/transactions/", tx_payload)
    tx_id = (json.loads(body or "{}") or {}).get("id") if status < 300 else None
    step("POST /transactions/", status == 201 and bool(tx_id), f"status={status} {body[:200]}")
    status, body = call(base, "GET", "/transactions/")
    found = tx_id and tx_id in body
    step("transaction visible en liste", bool(found), f"status={status}")

    invoice_number = f"FACT-E2E-{suffix}"
    status, body = call(base, "POST", "/invoices/", {
        "number": invoice_number,
        "customer_name": f"{MARK} Client {suffix}",
        "customer_email": f"e2e-{suffix}@example.com",
        "issue_date": "2026-12-14",
        "due_date": "2027-01-13",
        "items": [{"description": f"{MARK} prestation", "quantity": 2, "unit_price": 50, "tax_rate": 20}],
    })
    invoice_id = (json.loads(body or "{}") or {}).get("id") if status < 300 else None
    step("POST /invoices/ + customer_name écho", status == 201 and f"{MARK} Client {suffix}" in body, f"status={status} {body[:220]}")
    status, body = call(base, "GET", "/invoices/")
    step("facture visible en liste", bool(invoice_id and invoice_id in body), f"status={status}")

    status, body = call(base, "GET", "/payment-methods/")
    methods = as_list(body) if status == 200 else []
    step("GET /payment-methods/ (seed)", status == 200 and len(methods) >= 1, f"status={status} n={len(methods)}")
    method_id = methods[0].get("id") if methods else None
    reference = f"E2E-{suffix}"
    if invoice_id and method_id:
        status, body = call(base, "POST", "/payments/", {
            "invoice_id": invoice_id,
            "payment_method_id": method_id,
            "amount": 120,
            "currency": "EUR",
            "payment_type": "invoice",
            "status": "pending",
            "reference": reference,
        })
        step("POST /payments/ + reference (external_id) écho", status == 201 and reference in body, f"status={status} {body[:220]}")
        status, body = call(base, "GET", "/payments/")
        step("paiement visible en liste", reference in body, f"status={status}")
    else:
        step("POST /payments/", False, "invoice_id ou method_id manquant")

    status, body = call(base, "GET", "/balance-sheet/templates")
    templates = as_list(body) if status == 200 else []
    step("GET /balance-sheet/templates", status == 200 and len(templates) >= 1, f"status={status} n={len(templates)}")
    status, body = call(base, "GET", "/balance-sheet/templates/default")
    step("GET templates/default jamais 500", status in (200, 404), f"status={status}")

    status, body = call(base, "POST", "/balance-sheet/drafts", {"name": f"{MARK} bilan {suffix}", "fiscal_year": 2026})
    draft_id = (json.loads(body or "{}") or {}).get("id") if status < 300 else None
    step("POST /balance-sheet/drafts", status == 201 and bool(draft_id), f"status={status} {body[:200]}")
    if draft_id:
        status, body = call(base, "GET", f"/balance-sheet/drafts/{draft_id}/categories")
        step("GET drafts/{id}/categories", status == 200 and "actif" in body, f"status={status} {body[:160]}")
        status, body = call(base, "POST", f"/balance-sheet/drafts/{draft_id}/items", {
            "category": "actif", "account_code": "512", "account_name": f"{MARK} Banque {suffix}", "amount": 999,
        })
        item_id = (json.loads(body or "{}") or {}).get("id") if status < 300 else None
        step("POST items", status == 201 and bool(item_id), f"status={status} {body[:200]}")
        if item_id:
            status, body = call(base, "PUT", f"/balance-sheet/drafts/{draft_id}/items/{item_id}", {"amount": 1000})
            step("PUT items/{id}", status == 200 and "1000" in body, f"status={status} {body[:160]}")
        status, body = call(base, "GET", f"/balance-sheet/drafts/{draft_id}/export")
        step("GET export CSV", status == 200 and "512" in body and "1000" in body, f"status={status} {body[:120]!r}")
        status, _ = call(base, "DELETE", f"/balance-sheet/drafts/{draft_id}")
        step("DELETE draft (nettoyage)", status == 204, f"status={status}")

    print(f"\n{len(FAILURES)} échec(s) : {FAILURES}")
    return 1 if FAILURES else 0


if __name__ == "__main__":
    sys.exit(main())
