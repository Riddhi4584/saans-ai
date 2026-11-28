"""Daily Routine Planner API router."""

from fastapi import APIRouter
from app.schemas.planner import RoutineRequest, RoutineResponse
from app.services.routine_optimizer import RoutineOptimizerService
from app.services.aqi_service import AQIService

router = APIRouter(prefix="/planner", tags=["Daily Planner"])
planner_service = RoutineOptimizerService()
aqi_service = AQIService()


@router.post("/optimize", response_model=RoutineResponse)
async def optimize_routine(request: RoutineRequest):
    """Generate personalized low-emission daily routine minimizing exposure during pollution peaks."""
    # Obtain local AQI context
    lat = request.latitude or 28.6139
    lon = request.longitude or 77.2090
    aqi_data = await aqi_service.get_current_aqi(lat, lon, request.location_name)
    return planner_service.optimize_routine(request, current_aqi=aqi_data.aqi_us)
