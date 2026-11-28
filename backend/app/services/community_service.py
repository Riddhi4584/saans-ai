"""Community Sustainability Service.
Manages citizen-led clean air challenges, eco-actions, and collective impact metrics.
Maintains clear transparency between self-reported actions and atmospheric measurements.
"""

import uuid
from typing import List, Dict, Any
from app.database import get_db
from app.schemas.community import (
    CommunityActionCreate,
    CommunityActionItem,
    CommunityChallengeItem,
    CommunityOverviewResponse
)

# Standard action impact lookup (kg CO2, g PM2.5 avoided)
ACTION_IMPACT_METRICS: Dict[str, Dict[str, float]] = {
    "metro_commute": {"co2_kg": 3.1, "pm25_g": 0.45},
    "carpool_shared": {"co2_kg": 2.4, "pm25_g": 0.35},
    "ev_switch": {"co2_kg": 4.2, "pm25_g": 0.60},
    "zero_waste_compost": {"co2_kg": 1.5, "pm25_g": 2.00},
    "n95_distribution": {"co2_kg": 0.2, "pm25_g": 1.50},
    "indoor_purifier_tuneup": {"co2_kg": 0.5, "pm25_g": 0.80}
}

DEFAULT_CHALLENGES = [
    {
        "id": "chal_metro_1000",
        "title": "Winter Metro Milestone",
        "description": "Shift 300 private car journeys to the Electric Metro to save 1,000 kg of urban CO2 and reduce street-level NO2.",
        "category": "transit",
        "target_co2_kg": 1000.0,
        "badge_name": "Metro Master 🎖️",
    },
    {
        "id": "chal_carpool_500",
        "title": "Clean Commute Carpool",
        "description": "Share rides with colleagues and neighbors to eliminate 500 single-occupant cold-start vehicle trips.",
        "category": "transit",
        "target_co2_kg": 500.0,
        "badge_name": "Carpool Champion 🚗",
    },
    {
        "id": "chal_smoke_free",
        "title": "Zero-Combustion Neighborhood",
        "description": "Keep homes free of incense (agarbatti), mosquito coils, and report open biomass burning.",
        "category": "indoor_and_civic",
        "target_co2_kg": 250.0,
        "badge_name": "Clean Air Guardian 🛡️",
    }
]


class CommunityService:
    """Manages community sustainability challenges and impact tracking."""

    def __init__(self):
        self._ensure_default_challenges()

    def _ensure_default_challenges(self):
        """Seed default challenges if table is empty."""
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT COUNT(*) FROM community_challenges")
            count = cursor.fetchone()[0]
            if count == 0:
                for ch in DEFAULT_CHALLENGES:
                    cursor.execute(
                        """
                        INSERT INTO community_challenges 
                        (id, title, description, category, target_co2_kg, current_co2_kg, participant_count, badge_name, is_active)
                        VALUES (?, ?, ?, ?, ?, 0.0, 0, ?, 1)
                        """,
                        (ch["id"], ch["title"], ch["description"], ch["category"], ch["target_co2_kg"], ch["badge_name"])
                    )
                # Seed some initial verified actions for rich UI demonstration
                initial_actions = [
                    ("chal_metro_1000", "metro_commute", "Took Delhi Metro Blue Line instead of driving petrol sedan (22 km round trip)", 3.4, 0.55, "Aarav S."),
                    ("chal_carpool_500", "carpool_shared", "Organized 3-person carpool for office commute along Ring Road", 2.8, 0.40, "Priya M."),
                    ("chal_smoke_free", "indoor_purifier_tuneup", "Cleaned HEPA pre-filters and replaced mosquito coils with window mesh", 0.5, 0.80, "Rohan K."),
                    ("chal_metro_1000", "metro_commute", "Switched daily college commute to Airport Express Metro line", 3.1, 0.45, "Meera V.")
                ]
                for cid, act_type, desc, co2, pm, user in initial_actions:
                    act_id = f"act_{uuid.uuid4().hex[:8]}"
                    cursor.execute(
                        """
                        INSERT INTO community_actions (id, challenge_id, action_type, description, co2_saved_kg, pm25_avoided_g, user_pseudonym)
                        VALUES (?, ?, ?, ?, ?, ?, ?)
                        """,
                        (act_id, cid, act_type, desc, co2, pm, user)
                    )
                    cursor.execute(
                        """
                        UPDATE community_challenges 
                        SET current_co2_kg = current_co2_kg + ?, participant_count = participant_count + 1
                        WHERE id = ?
                        """,
                        (co2, cid)
                    )
                conn.commit()

    def log_action(self, req: CommunityActionCreate) -> CommunityActionItem:
        """Record a citizen-reported eco action and calculate avoided emissions."""
        act_id = f"act_{uuid.uuid4().hex[:8]}"
        metrics = ACTION_IMPACT_METRICS.get(req.action_type, {"co2_kg": 1.0, "pm25_g": 0.2})
        co2_saved = metrics["co2_kg"]
        pm25_avoided = metrics["pm25_g"]

        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO community_actions (id, challenge_id, action_type, description, co2_saved_kg, pm25_avoided_g, user_pseudonym)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (act_id, req.challenge_id, req.action_type, req.description, co2_saved, pm25_avoided, req.user_pseudonym)
            )
            if req.challenge_id:
                cursor.execute(
                    """
                    UPDATE community_challenges 
                    SET current_co2_kg = current_co2_kg + ?, participant_count = participant_count + 1
                    WHERE id = ?
                    """,
                    (co2_saved, req.challenge_id)
                )
            conn.commit()

            cursor.execute("SELECT created_at FROM community_actions WHERE id = ?", (act_id,))
            created_at = cursor.fetchone()[0]

        return CommunityActionItem(
            id=act_id,
            action_type=req.action_type,
            description=req.description,
            co2_saved_kg=co2_saved,
            pm25_avoided_g=pm25_avoided,
            user_pseudonym=req.user_pseudonym,
            created_at=str(created_at)
        )

    def get_overview(self) -> CommunityOverviewResponse:
        """Fetch community overview, challenge progress, and recent actions."""
        with get_db() as conn:
            cursor = conn.cursor()
            # Totals
            cursor.execute("SELECT COALESCE(SUM(co2_saved_kg), 0), COALESCE(SUM(pm25_avoided_g), 0), COUNT(*) FROM community_actions")
            row = cursor.fetchone()
            total_co2 = round(row[0], 1)
            total_pm25 = round(row[1], 1)
            total_actions = row[2]

            # Challenges
            cursor.execute("SELECT id, title, description, category, target_co2_kg, current_co2_kg, participant_count, badge_name, is_active FROM community_challenges")
            challenges: List[CommunityChallengeItem] = []
            for r in cursor.fetchall():
                tgt = r[4]
                curr = r[5]
                pct = min(100.0, round((curr / tgt) * 100.0, 1)) if tgt > 0 else 0.0
                challenges.append(
                    CommunityChallengeItem(
                        id=r[0],
                        title=r[1],
                        description=r[2],
                        category=r[3],
                        target_co2_kg=tgt,
                        current_co2_kg=round(curr, 1),
                        participant_count=r[6],
                        badge_name=r[7],
                        is_active=bool(r[8]),
                        progress_percentage=pct
                    )
                )

            # Recent actions
            cursor.execute("SELECT id, action_type, description, co2_saved_kg, pm25_avoided_g, user_pseudonym, created_at FROM community_actions ORDER BY created_at DESC LIMIT 10")
            recent: List[CommunityActionItem] = []
            for r in cursor.fetchall():
                recent.append(
                    CommunityActionItem(
                        id=r[0],
                        action_type=r[1],
                        description=r[2],
                        co2_saved_kg=r[3],
                        pm25_avoided_g=r[4],
                        user_pseudonym=r[5],
                        created_at=str(r[6])
                    )
                )

        return CommunityOverviewResponse(
            total_co2_saved_kg=total_co2,
            total_pm25_avoided_g=total_pm25,
            total_participants=total_actions,
            challenges=challenges,
            recent_actions=recent
        )
