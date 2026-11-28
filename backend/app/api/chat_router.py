"""GenAI Conversational Assistant API router."""

from fastapi import APIRouter
from app.schemas.chat import ChatQueryRequest, ChatQueryResponse
from app.services.rag_engine import RAGEngineService

router = APIRouter(prefix="/chat", tags=["GenAI Assistant"])
rag_service = RAGEngineService()


@router.post("/query", response_model=ChatQueryResponse)
async def chat_query(request: ChatQueryRequest):
    """Query GenAI assistant with retrieval grounding against verified scientific standards."""
    return await rag_service.answer_query(request)
