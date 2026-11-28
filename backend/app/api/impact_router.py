"""What-If Impact Simulator API router."""

from fastapi import APIRouter
from app.schemas.impact import WhatIfRequest, WhatIfResponse
from app.services.impact_calculator import ImpactCalculatorService

router = APIRouter(prefix="/impact", tags=["What-If Simulator"])
impact_service = ImpactCalculatorService()


@router.post("/simulate", response_model=WhatIfResponse)
async def simulate_impact(request: WhatIfRequest):
    """Compute multimodal emissions comparison, fuel cost savings, and seasonal benefits."""
    return impact_service.calculate_simulation(request)
