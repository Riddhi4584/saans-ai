"""Pydantic schemas for Family Safety Profile."""

from typing import List, Optional
from pydantic import BaseModel, Field


class FamilyProfileBase(BaseModel):
    profile_name: str = Field("My Household", max_length=50)
    household_members: int = Field(3, ge=1, le=20)
    has_children: bool = False
    has_elderly: bool = False
    has_respiratory_sensitivity: bool = False
    has_outdoor_worker: bool = False
    home_size_sqft: float = Field(850.0, ge=100.0, le=10000.0)
    has_air_purifier: bool = False
    kitchen_ventilation_type: str = Field("exhaust_fan", description="exhaust_fan, electric_chimney, natural_window, none")


class FamilyProfileCreate(FamilyProfileBase):
    pass


class FamilyProfileResponse(FamilyProfileBase):
    id: str
    custom_risk_tier: str
    protective_action_checklist: List[str]
    indoor_air_guideline: str
    commute_guidelines: List[str]
