"""AQI and Weather API router."""

from fastapi import APIRouter, Query
from typing import List
from app.schemas.aqi import (
    AQICurrentResponse,
    AQIForecastResponse,
    LocationSearchResult
)
from app.services.aqi_service import AQIService

router = APIRouter(prefix="/aqi", tags=["Air Quality & Weather"])
aqi_service = AQIService()


@router.get("/current", response_model=AQICurrentResponse)
async def get_current_aqi(
    latitude: float = Query(28.6139, ge=-90.0, le=90.0, description="Latitude"),
    longitude: float = Query(77.2090, ge=-180.0, le=180.0, description="Longitude"),
    location_name: str = Query("Delhi NCR, India", min_length=2, max_length=120)
):
    """Retrieve current air quality, particulate pollutants, and meteorological data."""
    return await aqi_service.get_current_aqi(
        latitude=latitude,
        longitude=longitude,
        location_name=location_name
    )


@router.get("/forecast", response_model=AQIForecastResponse)
async def get_forecast(
    latitude: float = Query(28.6139, ge=-90.0, le=90.0),
    longitude: float = Query(77.2090, ge=-180.0, le=180.0),
    location_name: str = Query("Delhi NCR, India", min_length=2, max_length=120)
):
    """Retrieve 48-hour hourly air quality forecast with diurnal curve evaluation."""
    return await aqi_service.get_forecast(
        latitude=latitude,
        longitude=longitude,
        location_name=location_name
    )


@router.get("/locations", response_model=List[LocationSearchResult])
async def search_locations(
    query: str = Query(..., min_length=2, max_length=60, description="City or region name to search")
):
    """Search global and regional locations."""
    return await aqi_service.search_locations(query)
