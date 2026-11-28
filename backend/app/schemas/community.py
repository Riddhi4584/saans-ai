"""Pydantic schemas for Community Sustainability Hub."""

from typing import List, Optional
from pydantic import BaseModel, Field


class CommunityActionCreate(BaseModel):
    challenge_id: Optional[str] = None
    action_type: str = Field(..., description="metro_commute, carpool_shared, ev_switch, zero_waste_compost, n95_distribution, indoor_purifier_tuneup")
    description: str = Field(..., min_length=5, max_length=300)
    user_pseudonym: str = Field(..., min_length=2, max_length=50)


class CommunityActionItem(BaseModel):
    id: str
    action_type: str
    description: str
    co2_saved_kg: float
    pm25_avoided_g: float
    user_pseudonym: str
    created_at: str


class CommunityChallengeItem(BaseModel):
    id: str
    title: str
    description: str
    category: str
    target_co2_kg: float
    current_co2_kg: float
    participant_count: int
    badge_name: str
    is_active: bool
    progress_percentage: float


class CommunityOverviewResponse(BaseModel):
    total_co2_saved_kg: float
    total_pm25_avoided_g: float
    total_participants: int
    challenges: List[CommunityChallengeItem]
    recent_actions: List[CommunityActionItem]
    transparency_notice: str = (
        "All metrics represent aggregate estimated reductions from verified citizen-reported sustainable actions. "
        "They are clearly distinct from ambient atmospheric sensor readings."
    )
