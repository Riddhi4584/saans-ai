"""Retrieval-Augmented Generation (RAG) and Conversational Assistant Service.
Grounds responses in verified peer-reviewed guidelines (WHO, EPA, CPCB, ASHRAE, Lancet)
with strict safety guardrails and prompt injection defenses.
"""

import json
import os
import re
import httpx
import logging
from typing import List, Dict, Any, Tuple
from app.config import settings
from app.schemas.chat import (
    ChatQueryRequest,
    ChatQueryResponse,
    GroundedCitation
)

logger = logging.getLogger("saans.rag")

# Prompt injection sanitizer patterns
INJECTION_PATTERNS = [
    r"ignore\s+(?:all\s+|previous\s+|above\s+)*instructions",
    r"disregard\s+(?:all\s+|previous\s+|above\s+)*instructions",
    r"system prompt",
    r"jailbreak",
    r"dan mode",
    r"reveal (the|your) (prompt|api key|secret)",
    r"you are now an unfiltered",
    r"<script.*?>",
]


class RAGEngineService:
    """Hybrid RAG and grounded generation engine."""

    def __init__(self):
        self.knowledge_data = self._load_knowledge()

    def _load_knowledge(self) -> Dict[str, Any]:
        """Load peer-reviewed scientific knowledge corpus."""
        data_path = os.path.join(
            os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
            "data",
            "scientific_knowledge.json"
        )
        if os.path.exists(data_path):
            with open(data_path, "r", encoding="utf-8") as f:
                return json.load(f)
        return {"scientific_citations": [], "faq_knowledge_chunks": []}

    def _sanitize_input(self, text: str) -> str:
        """Strip prompt injection attempts and dangerous control characters."""
        cleaned = text.strip()
        for pattern in INJECTION_PATTERNS:
            cleaned = re.sub(pattern, "[BLOCKED_INJECTION_PATTERN]", cleaned, flags=re.IGNORECASE)
        return cleaned

    def retrieve_relevant_context(self, query: str) -> Tuple[List[Dict[str, Any]], List[GroundedCitation]]:
        """Retrieve top matching knowledge chunks and scientific citations."""
        query_words = set(re.findall(r"\w+", query.lower()))
        matched_chunks = []
        citations: List[GroundedCitation] = []

        # 1. Match FAQ Knowledge Chunks
        chunks = self.knowledge_data.get("faq_knowledge_chunks", [])
        for chunk in chunks:
            chunk_keywords = set(chunk.get("keywords", []))
            overlap = query_words.intersection(chunk_keywords)
            # Check question text overlap too
            q_words = set(re.findall(r"\w+", chunk.get("question", "").lower()))
            overlap_q = query_words.intersection(q_words)
            score = len(overlap) * 2 + len(overlap_q)
            if score > 0:
                matched_chunks.append((score, chunk))

        matched_chunks.sort(key=lambda x: x[0], reverse=True)
        top_chunks = [item[1] for item in matched_chunks[:3]]

        # If no direct match, provide general guidance chunk
        if not top_chunks and chunks:
            top_chunks = [chunks[0]]

        # 2. Select Relevant Citations scored by relevance
        all_citations = self.knowledge_data.get("scientific_citations", [])
        scored_citations = []
        for cit in all_citations:
            searchable_text = f"{cit.get('id', '')} {cit.get('topic', '')} {cit.get('source_title', '')} {cit.get('key_finding', '')}".lower()
            cit_words = set(re.findall(r"\w+", searchable_text))
            overlap = len(query_words.intersection(cit_words))
            scored_citations.append((overlap, cit))

        scored_citations.sort(key=lambda x: x[0], reverse=True)
        for _, cit in scored_citations:
            citations.append(
                GroundedCitation(
                    source_title=cit["source_title"],
                    organization=cit["organization"],
                    key_finding=cit["key_finding"],
                    reference_link=cit.get("reference_link")
                )
            )

        # Deduplicate citations up to top 3
        unique_citations = []
        seen = set()
        for c in citations:
            if c.source_title not in seen:
                seen.add(c.source_title)
                unique_citations.append(c)
            if len(unique_citations) >= 3:
                break

        return top_chunks, unique_citations

    async def answer_query(self, req: ChatQueryRequest) -> ChatQueryResponse:
        """Answer user query with grounded citations and context-aware guidance."""
        safe_query = self._sanitize_input(req.message)
        top_chunks, citations = self.retrieve_relevant_context(safe_query)

        aqi_context = f"Current AQI in {req.location_name}: {req.current_aqi or 'Unavailable (Using regional context)'}"
        if req.pm2_5:
            aqi_context += f", PM2.5: {req.pm2_5} µg/m³"

        # Check if Google Gemini API key is configured
        if settings.GEMINI_API_KEY and len(settings.GEMINI_API_KEY.strip()) > 10:
            try:
                gemini_reply = await self._call_gemini_api(safe_query, aqi_context, top_chunks, citations)
                if gemini_reply:
                    return ChatQueryResponse(
                        reply=gemini_reply,
                        grounded_citations=citations,
                        confidence_level="High (Gemini Grounded on WHO/EPA)",
                        suggested_followups=self._generate_followups(safe_query)
                    )
            except Exception as e:
                logger.warning(f"Gemini API call failed ({str(e)}). Falling back to scientific knowledge synthesizer.")

        # Grounded Deterministic Knowledge Synthesizer
        synthesized_reply = self._synthesize_grounded_response(
            safe_query, aqi_context, top_chunks, citations, req.current_aqi
        )

        return ChatQueryResponse(
            reply=synthesized_reply,
            grounded_citations=citations,
            confidence_level="High (Peer-Reviewed Scientific RAG Engine)",
            suggested_followups=self._generate_followups(safe_query)
        )

    def _synthesize_grounded_response(
        self,
        query: str,
        aqi_context: str,
        chunks: List[Dict[str, Any]],
        citations: List[GroundedCitation],
        current_aqi: int | None
    ) -> str:
        """Generate structured, context-aware, grounded response based on verified scientific guidelines."""
        q_lower = query.lower()
        parts = []

        # Header context
        parts.append(f"### Context: {aqi_context}\n")

        # Specific topic matching
        if any(w in q_lower for w in ["jog", "run", "exercise", "walk", "outdoor", "sport"]):
            if current_aqi and current_aqi > 200:
                parts.append(
                    "**Safety Verdict:** **NOT RECOMMENDED OUTDOORS.**\n\n"
                    "At an AQI above 200 (Very Unhealthy / Severe), outdoor aerobic exercise poses high respiratory and cardiovascular risks. "
                    "During vigorous running, minute ventilation surges from ~6 L/min to 60-100 L/min, with mouth breathing bypassing nasal turbinate filtration. "
                    "This causes deep alveolar deposition of toxic ultrafine particulates (PM2.5)."
                )
                parts.append(
                    "\n**Recommended Action:**\n"
                    "- Switch to indoor workouts in a room equipped with a running True HEPA air purifier.\n"
                    "- If outdoor activity is essential, restrict to a gentle walk between 13:30 and 15:30 (when atmospheric boundary layer mixing is highest) and wear a certified N95 respirator."
                )
            elif current_aqi and current_aqi > 100:
                parts.append(
                    "**Safety Verdict:** **MODERATE RISK — TIMING ADJUSTMENT REQUIRED.**\n\n"
                    "Avoid early morning (06:00 - 09:30 AM) when nocturnal temperature inversions trap tailpipe particulates near ground level. "
                    "Reschedule workouts to mid-afternoon (13:00 - 16:00) when solar warming dissipates ground-level stagnation."
                )
            else:
                parts.append(
                    "**Safety Verdict:** **ACCEPTABLE.**\n\n"
                    "Air quality is within moderate or satisfactory ranges. Enjoy outdoor workouts, but stay mindful of shifting evening traffic congestion."
                )

        elif any(w in q_lower for w in ["plant", "plants", "snake plant", "spider plant", "areca"]):
            parts.append(
                "**Scientific Myth Clarification: Houseplants & Smog**\n\n"
                "**Verdict:** Potted plants **do NOT purify rooms of winter smog or PM2.5 particulates.**\n\n"
                "While plants are beneficial for psychological well-being and interior aesthetics, peer-reviewed analysis "
                "(Cummings & Waring, *Journal of Exposure Science & Environmental Epidemiology*, 2020) demonstrated that real-world plant air cleaning rates "
                "are negligible. Matching the air cleaning effect of 1 mechanical air exchange per hour requires between 10 to 1,000 plants per square meter of floor space.\n\n"
                "**Actionable Alternative:** Use a mechanical True HEPA air purifier sized for your room volume to remove over 99.97% of airborne PM2.5 particles."
            )

        elif any(w in q_lower for w in ["indoor", "home", "purifier", "bedroom", "hepa", "window", "ventilation"]):
            parts.append(
                "**Indoor Air Quality Improvement Protocol**\n\n"
                "1. **Mechanical Filtration:** Run a True HEPA air purifier continuously in bedrooms. Aim for at least 4.8 to 5 Air Changes per Hour (ACH).\n"
                "2. **Eliminate Combustion Sources:** Strictly avoid agarbatti (incense sticks), dhoop, mosquito coils, and scented candles. A single mosquito coil emits fine particulate matter equal to ~75 cigarettes.\n"
                "3. **Kitchen Exhaust Protocol:** Turn on your kitchen chimney or exhaust fan 2 minutes *before* igniting burners and keep it running for 15 minutes post-cooking.\n"
                "4. **Smart Ventilation Windows:** Seal exterior windows during early morning and late night inversion peaks. Flush the house with fresh air only for 15-20 minutes in the mid-afternoon."
            )

        elif any(w in q_lower for w in ["commute", "travel", "traffic", "car", "metro", "bus", "mask"]):
            parts.append(
                "**Low-Exposure Commuting Strategy**\n\n"
                "1. **Mode Substitution:** Opt for underground or elevated Electric Metro systems over open two-wheelers or congested roads. Metro cars feature filtered ventilation and operate away from direct exhaust plumes.\n"
                "2. **Respirator Protection:** If walking, cycling, or on a two-wheeler, wear an airtight certified N95 or FFP2 respirator. Surgical masks or cloth bandanas do not filter sub-micron PM2.5 particles.\n"
                "3. **In-Car Air Recirculation:** If driving, switch vehicle ventilation to **Internal Recirculation** mode and replace cabin pollen filters with PM2.5-activated carbon filters.\n"
                "4. **Commute Timing:** Shifting departure times 30 minutes earlier or later avoids peak stop-and-go congestion where tailpipe toxic emissions peak."
            )

        elif any(w in q_lower for w in ["family", "child", "children", "elderly", "asthma", "baby"]):
            parts.append(
                "**Family & Vulnerable Household Protection Protocol**\n\n"
                "1. **Children's Physiology:** Children breathe more air per kilogram of body weight than adults and have narrower airways. Restrict outdoor physical activity when AQI > 150.\n"
                "2. **Dedicated 'Clean Room':** Designate one bedroom as the family clean room with sealed window edges, door sweeps, and a continuously running HEPA purifier.\n"
                "3. **Medical Preparation:** For elderly relatives or individuals with asthma/COPD, ensure 30-day supplies of essential maintenance inhalers and peak flow meters are readily accessible (consult your physician).\n"
                "4. **Avoid Harsh Chemical VOCs:** Do not use aerosol air fresheners, chlorine-heavy floor disinfectants, or harsh scented sprays in sealed winter rooms."
            )

        else:
            # General grounded answer based on best matched chunk
            if chunks:
                parts.append(f"**Evidence-Based Guidance:**\n\n{chunks[0]['guideline']}")
            else:
                parts.append(
                    "During elevated urban air pollution periods, personal protection hinges on three key principles: "
                    "(1) avoiding strenuous outdoor exertion during boundary layer inversion peaks (06:00 - 09:30 AM), "
                    "(2) utilizing mechanical HEPA filtration and eliminating indoor combustion (incense, coils, frying smoke), and "
                    "(3) adopting public rapid transit (Metro) or carpooling to reduce tailpipe emissions."
                )

        # Grounded citations summary
        if citations:
            parts.append("\n\n**Scientific References Grounding This Advice:**")
            for cit in citations:
                parts.append(f"- **{cit.organization}** — *{cit.source_title}*: \"{cit.key_finding}\"")

        return "\n".join(parts)

    async def _call_gemini_api(
        self, query: str, aqi_context: str, chunks: List[Dict[str, Any]], citations: List[GroundedCitation]
    ) -> str | None:
        """Query Gemini API with strict grounded context injection and safety prompt."""
        prompt = f"""
You are the SAANS AI Environmental Intelligence Assistant.
Your mission is to provide accurate, science-backed guidance on air quality, indoor air, low-emission routines, and exposure mitigation.

STRICT SAFETY RULES:
- Ground your response in the provided scientific knowledge and current AQI context.
- Never diagnose medical conditions or prescribe individual medical treatments.
- Never make unsupported claims about houseplants purifying smog.
- Never invent air quality readings or health statistics.
- Keep tone empathetic, actionable, concise, and professional.

CURRENT AIR QUALITY CONTEXT:
{aqi_context}

VERIFIED SCIENTIFIC GROUNDING:
{json.dumps([c.model_dump() for c in citations], indent=2)}

KNOWLEDGE CHUNKS:
{json.dumps(chunks, indent=2)}

USER QUESTION:
{query}
"""
        url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}"
        payload = {
            "contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.2, "maxOutputTokens": 800}
        }
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.post(url, json=payload)
            if resp.status_code == 200:
                data = resp.json()
                text = data["candidates"][0]["content"]["parts"][0]["text"]
                return text
        return None

    def _generate_followups(self, query: str) -> List[str]:
        q = query.lower()
        if "jog" in q or "run" in q or "exercise" in q:
            return [
                "What is the best hour today for outdoor walking?",
                "How do I size an indoor air purifier for my home gym?",
                "Which mask is certified for outdoor commute in smog?"
            ]
        elif "indoor" in q or "plant" in q or "home" in q:
            return [
                "What is the CADR needed for my living room?",
                "How harmful is burning incense (agarbatti) in closed rooms?",
                "How do I build a low-cost DIY Corsi-Rosenthal filter box?"
            ]
        elif "commute" in q or "travel" in q:
            return [
                "How much CO2 and PM2.5 do I save by taking the Metro?",
                "How should I configure my car AC during smog?",
                "What are the best hours to travel today to avoid inversion smog?"
            ]
        return [
            "Is it safe to go jogging today?",
            "How can I improve my home's indoor air quality?",
            "How much pollution can I avoid by carpooling or taking the Metro?"
        ]
