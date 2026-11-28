"""Pydantic schemas for What-If Impact Simulator."""

from typing import List, Optional
from pydantic import BaseModel, Field


class WhatIfRequest(BaseModel):
    baseline_mode: str = Field("solo_petrol_car", description="solo_petrol_car, solo_diesel_car, petrol_suv, two_wheeler_ice")
    one_way_distance_km: float = Field(15.0, ge=0.5, le=300.0)
    round_trips_per_week: int = Field(5, ge=1, le=14)
    current_passengers: int = Field(1, ge=1, le=7)
    weeks_in_smog_season: int = Field(12, ge=1, le=52)


class AlternativeOption(BaseModel):
    mode_key: str
    mode_name: str
    co2_kg_per_week: float
    pm25_g_per_week: float
    nox_g_per_week: float
    co2_savings_kg_per_week: float
    pm25_savings_g_per_week: float
    co2_season_savings_kg: float
    pm25_season_savings_g: float
    cost_inr_per_week: float
    cost_savings_inr_per_week: float
    health_benefit_score: str
    practicality_notes: str


class WhatIfResponse(BaseModel):
    baseline_summary: str
    baseline_co2_kg_per_week: float
    baseline_pm25_g_per_week: float
    baseline_nox_g_per_week: float
    total_km_per_week: float
    alternatives: List[AlternativeOption]
    best_recommendation: str
    calculation_methodology: str
    emission_factors_used: dict
    transparency_disclaimer: str = (
        "Calculations are mathematical estimations based on IPCC, ARAI (Automotive Research Association of India), "
        "and EPA standard emissions factors per passenger-kilometer. They represent avoided tailpipe & lifecycle emissions, "
        "not direct ambient micro-sensor measurements."
    )
