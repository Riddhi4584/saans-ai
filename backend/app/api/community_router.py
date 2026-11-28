"""Community Sustainability API router."""

from fastapi import APIRouter
from app.schemas.community import (
    CommunityActionCreate,
    CommunityActionItem,
    CommunityOverviewResponse
)
from app.services.community_service import CommunityService

router = APIRouter(prefix="/community", tags=["Community Sustainability"])
community_service = CommunityService()


@router.get("/overview", response_model=CommunityOverviewResponse)
async def get_community_overview():
    """Retrieve aggregate emissions saved, active challenges, and recent eco actions."""
    return community_service.get_overview()


@router.post("/actions", response_model=CommunityActionItem)
async def log_community_action(request: CommunityActionCreate):
    """Log an eco-friendly action and increment community challenge totals."""
    return community_service.log_action(request)
