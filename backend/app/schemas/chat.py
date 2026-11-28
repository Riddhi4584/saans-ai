"""Pydantic schemas for the GenAI Conversational Assistant."""

from typing import List, Optional
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str = Field(..., description="user or assistant")
    content: str


class ChatQueryRequest(BaseModel):
    message: str = Field(..., min_length=2, max_length=1500)
    location_name: Optional[str] = "Delhi NCR"
    current_aqi: Optional[int] = None
    pm2_5: Optional[float] = None
    conversation_history: List[ChatMessage] = Field(default_factory=list)


class GroundedCitation(BaseModel):
    source_title: str
    organization: str
    key_finding: str
    reference_link: Optional[str] = None


class ChatQueryResponse(BaseModel):
    reply: str
    grounded_citations: List[GroundedCitation]
    confidence_level: str = "High (WHO/EPA Grounded)"
    suggested_followups: List[str]
    disclaimer: str = (
        "SAANS AI provides environmental intelligence and exposure mitigation strategies. "
        "It does not provide medical diagnosis or individual clinical prescriptions. "
        "Consult healthcare practitioners for medical emergencies."
    )
