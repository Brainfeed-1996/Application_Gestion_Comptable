from fastapi import APIRouter

from app.api.v1.endpoints.accounts import router as accounts_router
from app.api.v1.endpoints.audit_logs import router as audit_logs_router
from app.api.v1.endpoints.auth import router as auth_router
from app.api.v1.endpoints.balance_history import router as balance_history_router
from app.api.v1.endpoints.balance_sheet import router as balance_sheet_router
from app.api.v1.endpoints.clients import router as clients_router
from app.api.v1.endpoints.health import router as health_router
from app.api.v1.endpoints.invoices import router as invoices_router
from app.api.v1.endpoints.journals import router as journals_router
from app.api.v1.endpoints.notifications import router as notifications_router
from app.api.v1.endpoints.organizations import router as organizations_router
from app.api.v1.endpoints.payment_methods import router as payment_methods_router
from app.api.v1.endpoints.payments import router as payments_router
from app.api.v1.endpoints.quotes import router as quotes_router
from app.api.v1.endpoints.reports import router as reports_router
from app.api.v1.endpoints.roadmap_modules import router as roadmap_router
from app.api.v1.endpoints.stats import router as stats_router
from app.api.v1.endpoints.system import router as system_router
from app.api.v1.endpoints.taxes import router as taxes_router
from app.api.v1.endpoints.transactions import router as transactions_router
from app.api.v1.endpoints.users import router as users_router

api_router = APIRouter()

api_router.include_router(accounts_router)
api_router.include_router(audit_logs_router)
api_router.include_router(auth_router)
api_router.include_router(balance_history_router)
api_router.include_router(balance_sheet_router)
api_router.include_router(clients_router)
api_router.include_router(health_router)
api_router.include_router(invoices_router)
api_router.include_router(journals_router)
api_router.include_router(notifications_router)
api_router.include_router(organizations_router)
api_router.include_router(payments_router)
api_router.include_router(payment_methods_router)
api_router.include_router(quotes_router)
api_router.include_router(reports_router)
api_router.include_router(roadmap_router)
api_router.include_router(stats_router)
api_router.include_router(system_router)
api_router.include_router(taxes_router)
api_router.include_router(transactions_router)
api_router.include_router(users_router)
