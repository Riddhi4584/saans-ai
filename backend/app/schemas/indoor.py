"""Pydantic schemas for the Indoor Air Quality Advisor."""

from typing import List, Optional
from pydantic import BaseModel, Field


class IndoorAssessmentRequest(BaseModel):
    room_name: str = Field("Living Room", description="Name of the room being evaluated")
    room_length_ft: float = Field(16.0, ge=5.0, le=100.0)
    room_width_ft: float = Field(14.0, ge=5.0, le=100.0)
    ceiling_height_ft: float = Field(10.0, ge=7.0, le=30.0)
    occupants: int = Field(2, ge=1, le=20)
    current_purifier_cadr_cfm: float = Field(0.0, ge=0.0, le=2000.0, description="Purifier CADR in CFM (0 if none)")
    cooking_fuel: str = Field("lpg", description="lpg, induction, piped_gas, biomass, kerosene")
    kitchen_location: str = Field("adjacent_open", description="separate_closed, adjacent_open, studio")
    has_kitchen_exhaust: bool = True
    exhaust_used_consistently: bool = True
    deep_frying_frequency_per_week: int = Field(3, ge=0, le=21)
    indoor_combustion_items: List[str] = Field(default_factory=list, description="incense_agarbatti, dhoop, mosquito_coils, candles, smoking")
    outdoor_aqi: int = Field(250, ge=0, le=999)


class MythBuster(BaseModel):
    claim: str
    scientific_verdict: str
    explanation: str
    peer_reviewed_source: str


class CADRAnalysis(BaseModel):
    room_volume_m3: float
    room_volume_cuft: float
    target_ach: float = Field(..., description="Target Air Changes per Hour for smog conditions (typically 4.8 to 5.0 ACH)")
    recommended_cadr_cfm: float
    current_ach: float
    is_adequate: bool
    adequacy_percentage: float


class IndoorAssessmentResponse(BaseModel):
    room_name: str
    overall_indoor_risk: str = Field(..., description="Low, Moderate, High, Critical")
    cadr_analysis: CADRAnalysis
    ventilation_protocol: List[str]
    cooking_smoke_controls: List[str]
    combustion_hazard_warnings: List[str]
    low_cost_diy_measures: List[str]
    plant_myth_busters: List[MythBuster]
    estimated_indoor_pm25_ugm3: float
