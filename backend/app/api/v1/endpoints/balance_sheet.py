from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import get_current_user
from app.database import get_session
from app.models.user import User
from app.schemas.balance_sheet import (
    BalanceSheetCalculatedResponse,
    BalanceSheetCategoriesResponse,
    BalanceSheetCategoryAccountCreate,
    BalanceSheetCategoryUpdate,
    BalanceSheetDraftCreate,
    BalanceSheetDraftListResponse,
    BalanceSheetDraftResponse,
    BalanceSheetDraftStatusUpdate,
    BalanceSheetDraftUpdate,
    BalanceSheetDuplicateRequest,
    BalanceSheetItemCreate,
    BalanceSheetItemResponse,
    BalanceSheetItemUpdate,
    BalanceSheetQuickCreate,
    BalanceSheetTemplateCreate,
    BalanceSheetTemplateResponse,
    BalanceSheetTemplateUpdate,
    BalanceSheetValidationResponse,
)
from app.services.balance_sheet_service import BalanceSheetTemplateService

router = APIRouter(prefix="/balance-sheet", tags=["balance-sheet"])


@router.get("/templates", response_model=list[BalanceSheetTemplateResponse])
async def list_templates(
    business_type: str | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    templates = await service.list_templates(business_type)
    return templates


@router.get("/templates/default", response_model=BalanceSheetTemplateResponse)
async def get_default_template(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    template = await service.get_default_template()
    return template


@router.post("/templates", response_model=BalanceSheetTemplateResponse, status_code=status.HTTP_201_CREATED)
async def create_template(
    data: BalanceSheetTemplateCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    template = await service.create_template(data.model_dump())
    return template


@router.put("/templates/{template_id}", response_model=BalanceSheetTemplateResponse)
async def update_template(
    template_id: UUID,
    data: BalanceSheetTemplateUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    template = await service.update_template(template_id, data.model_dump(exclude_unset=True))
    return template


@router.delete("/templates/{template_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_template(
    template_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    await service.delete_template(template_id)


@router.post("/templates/{template_id}/set-default", response_model=BalanceSheetTemplateResponse)
async def set_default_template(
    template_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    template = await service.set_default_template(template_id)
    return template


@router.get("/templates/{template_id}", response_model=BalanceSheetTemplateResponse)
async def get_template(
    template_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    template = await service.get_template(template_id)
    return template


@router.post("/templates/default", response_model=list[BalanceSheetTemplateResponse], status_code=status.HTTP_201_CREATED)
async def create_default_templates(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    templates = await service.create_default_templates()
    return templates


@router.get("/drafts", response_model=BalanceSheetDraftListResponse)
async def list_drafts(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: str | None = Query(None),
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.list_drafts(page, limit, status)


@router.get("/drafts/{draft_id}", response_model=BalanceSheetDraftResponse)
async def get_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.get_draft(draft_id)
    return draft


@router.post("/drafts", response_model=BalanceSheetDraftResponse, status_code=status.HTTP_201_CREATED)
async def create_draft(
    data: BalanceSheetDraftCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.create_draft(data.model_dump())
    return draft


@router.put("/drafts/{draft_id}", response_model=BalanceSheetDraftResponse)
async def update_draft(
    draft_id: UUID,
    data: BalanceSheetDraftUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.update_draft(draft_id, data.model_dump(exclude_unset=True))
    return draft


@router.post("/drafts/{draft_id}/calculate", response_model=BalanceSheetCalculatedResponse)
async def calculate_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.get_draft(draft_id)
    totals = await service.calculate_totals(draft.data, items=draft.items)
    return {"totals": totals, "draft_id": draft_id}


@router.post("/drafts/{draft_id}/finalize", response_model=BalanceSheetDraftResponse)
async def finalize_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.finalize_draft(draft_id)
    return draft


@router.delete("/drafts/{draft_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    await service.delete_draft(draft_id)


@router.post("/quick", response_model=BalanceSheetCalculatedResponse)
async def quick_generate(
    data: BalanceSheetQuickCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    totals, draft_id = await service.quick_generate(data.model_dump())
    return {"totals": totals, "draft_id": draft_id}


@router.put("/drafts/{draft_id}/status", response_model=BalanceSheetDraftResponse)
async def update_draft_status(
    draft_id: UUID,
    data: BalanceSheetDraftStatusUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.update_draft_status(draft_id, data.status)
    return draft


@router.post("/drafts/{draft_id}/duplicate", response_model=BalanceSheetDraftResponse)
async def duplicate_draft(
    draft_id: UUID,
    data: BalanceSheetDuplicateRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.duplicate_draft(draft_id, data.name)
    return draft


@router.get("/drafts/{draft_id}/validate", response_model=BalanceSheetValidationResponse)
async def validate_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    draft = await service.get_draft(draft_id)
    validation = await service.validate_balance(draft)
    return validation


@router.post("/drafts/{draft_id}/items", response_model=BalanceSheetItemResponse, status_code=status.HTTP_201_CREATED)
async def create_draft_item(
    draft_id: UUID,
    data: BalanceSheetItemCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.create_item(draft_id, data.model_dump())


@router.put("/drafts/{draft_id}/items/{item_id}", response_model=BalanceSheetItemResponse)
async def update_draft_item(
    draft_id: UUID,
    item_id: UUID,
    data: BalanceSheetItemUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.update_item(draft_id, item_id, data.model_dump(exclude_unset=True))


@router.get("/drafts/{draft_id}/categories", response_model=BalanceSheetCategoriesResponse)
async def get_draft_categories(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.get_categories(draft_id)


@router.put("/drafts/{draft_id}/categories/{category}", response_model=BalanceSheetCategoriesResponse)
async def update_draft_category(
    draft_id: UUID,
    category: str,
    data: BalanceSheetCategoryUpdate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.update_category(draft_id, category, data.model_dump().get("items") or [])


@router.post("/drafts/{draft_id}/categories/{category}/accounts", response_model=BalanceSheetCategoriesResponse)
async def add_account_to_draft_category(
    draft_id: UUID,
    category: str,
    data: BalanceSheetCategoryAccountCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    return await service.add_account_to_category(draft_id, category, data.model_dump())


@router.get("/drafts/{draft_id}/export")
async def export_draft(
    draft_id: UUID,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_session),
):
    service = BalanceSheetTemplateService(db, current_user.organization_id)
    csv_content = await service.export_draft_csv(draft_id)
    return Response(
        content=csv_content,
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="bilan-{draft_id}.csv"'},
    )
