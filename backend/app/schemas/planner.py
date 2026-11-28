"""Pydantic schemas for the AI Daily Routine Planner."""

from typing import List, Optional
from pydantic import BaseModel, Field


class RoutineRequest(BaseModel):
    target_date: str = Field(..., description="Target date in YYYY-MM-DD")
    location_name: str = Field("Delhi NCR", description="Location name or coordinates")
    latitude: Optional[float] = 28.6139
    longitude: Optional[float] = 77.2090
    commute_mode: str = Field("car", description="car, two_wheeler, bus, metro, walk, cycle, work_from_home")
    commute_time_start: str = Field("08:30", description="Start time HH:MM")
    commute_distance_km: float = Field(12.0, ge=0.0, le=200.0)
    has_return_commute: bool = True
    commute_return_start: str = Field("17:30", description="Return time HH:MM")
    outdoor_activity_type: Optional[str] = Field("morning_jog", description="morning_jog, evening_walk, sports, market, none")
    outdoor_activity_time: Optional[str] = Field("07:00", description="Activity time HH:MM")
    outdoor_activity_duration_mins: int = Field(45, ge=0, le=300)
    has_vulnerable_members: bool = Field(False, description="Children, elderly or respiratory sensitivities")
    workplace_ventilation: str = Field("ac_filtered", description="ac_filtered, natural_open, unventilated")


class ScheduleBlock(BaseModel):
    time_window: str
    activity_name: str
    original_action: str
    optimized_action: str
    aqi_forecast_level: int
    exposure_risk: str = Field(..., description="Low, Moderate, High, Severe")
    emission_impact: str
    scientific_rationale: str


class SustainableActionItem(BaseModel):
    title: str
    impact_co2_kg: float
    impact_pm25_g: float
    difficulty: str
    description: str


class RoutineResponse(BaseModel):
    target_date: str
    location_name: str
    baseline_exposure_index: int = Field(..., description="0-100 baseline exposure index")
    optimized_exposure_index: int = Field(..., description="0-100 optimized exposure index")
    exposure_reduction_pct: float
    estimated_emissions_saved_co2_kg: float
    protective_gear_needed: List[str]
    safe_outdoor_windows: List[str]
    unsafe_inversion_windows: List[str]
    window_ventilation_windows: List[str]
    schedule: List[ScheduleBlock]
    daily_sustainable_actions: List[SustainableActionItem]
    explanation: str
