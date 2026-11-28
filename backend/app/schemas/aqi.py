"""Pydantic schemas for Air Quality and Weather."""

from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class AQICategory(str, Enum):
    GOOD = "Good"
    MODERATE = "Moderate"
    SENSITIVE = "Unhealthy for Sensitive Groups"
    UNHEALTHY = "Unhealthy"
    VERY_UNHEALTHY = "Very Unhealthy"
    HAZARDOUS = "Hazardous"


class Pollutants(BaseModel):
    pm2_5: float = Field(..., description="PM2.5 concentration in µg/m³")
    pm10: float = Field(..., description="PM10 concentration in µg/m³")
    no2: Optional[float] = Field(None, description="NO2 concentration in µg/m³")
    so2: Optional[float] = Field(None, description="SO2 concentration in µg/m³")
    o3: Optional[float] = Field(None, description="Ozone concentration in µg/m³")
    co: Optional[float] = Field(None, description="Carbon Monoxide in µg/m³")


class Weather(BaseModel):
    temperature: float = Field(..., description="Temperature in Celsius")
    humidity: float = Field(..., description="Relative humidity percentage")
    wind_speed: float = Field(..., description="Wind speed in km/h")
    wind_direction: Optional[float] = Field(None, description="Wind direction in degrees")
    inversion_risk: str = Field(..., description="Low, Moderate, High boundary layer inversion trap risk")


class AQICurrentResponse(BaseModel):
    location_name: str
    latitude: float
    longitude: float
    aqi_us: int = Field(..., description="US EPA Air Quality Index (0-500)")
    aqi_in: int = Field(..., description="Indian CPCB Air Quality Index (0-500)")
    category: AQICategory
    category_code: str = Field(..., description="good, moderate, sensitive, unhealthy, very_unhealthy, hazardous")
    pollutants: Pollutants
    weather: Weather
    data_source: str
    recorded_at: str
    is_live_measurement: bool = True
    status_label: str = Field("Verified Live Measurement", description="Distinguishes live, model, or benchmark")
    health_advisory: str
    general_recommendations: List[str]


class ForecastHour(BaseModel):
    timestamp: str
    hour: int
    aqi_us: int
    pm2_5: float
    pm10: float
    category: AQICategory
    outdoor_advisory: str


class AQIForecastResponse(BaseModel):
    location_name: str
    latitude: float
    longitude: float
    data_source: str
    generated_at: str
    forecasts: List[ForecastHour]
    best_outdoor_window: str
    worst_smog_window: str
    diurnal_inversion_note: str


class LocationSearchResult(BaseModel):
    id: str
    name: str
    state: Optional[str] = None
    country: str
    latitude: float
    longitude: float
    timezone: str = "UTC"
