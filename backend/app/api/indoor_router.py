"""Indoor Air Quality Advisor API router."""

from fastapi import APIRouter
from app.schemas.indoor import IndoorAssessmentRequest, IndoorAssessmentResponse
from app.services.indoor_advisor import IndoorAdvisorService

router = APIRouter(prefix="/indoor", tags=["Indoor Air Quality"])
indoor_service = IndoorAdvisorService()


@router.post("/assess", response_model=IndoorAssessmentResponse)
async def assess_indoor_space(request: IndoorAssessmentRequest):
    """Calculate room HEPA CADR requirement, cooking smoke risks, and myth-busting analysis."""
    return indoor_service.assess_room(request)
