"""Family Safety Profile API router."""

from fastapi import APIRouter
from app.schemas.family import FamilyProfileCreate, FamilyProfileResponse
from app.services.family_service import FamilyService

router = APIRouter(prefix="/family", tags=["Family Safety"])
family_service = FamilyService()


@router.get("/profile", response_model=FamilyProfileResponse)
async def get_family_profile():
    """Retrieve family safety profile and personalized protective action checklist."""
    return family_service.get_or_create_profile()


@router.put("/profile", response_model=FamilyProfileResponse)
async def update_family_profile(request: FamilyProfileCreate):
    """Update family profile preferences and recalculate vulnerability tier."""
    return family_service.update_profile("default_family", request)
