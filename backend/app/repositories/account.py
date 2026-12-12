"""Shim de compatibilité : l'endpoint accounts importe `app.repositories.account`.

L'implémentation historique vit dans `account_repo.py` ; ce module la ré-exporte.
"""

from app.repositories.account_repo import AccountRepository

__all__ = ["AccountRepository"]
