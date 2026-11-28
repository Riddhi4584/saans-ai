"""Family Safety Profile Service.
Generates household-tailored exposure protection checklists without storing sensitive medical PII.
"""

from typing import List
from app.database import get_db
from app.schemas.family import (
    FamilyProfileCreate,
    FamilyProfileResponse
)


class FamilyService:
    """Manages household safety profiles and generates custom checklists."""

    def get_or_create_profile(self, profile_id: str = "default_family") -> FamilyProfileResponse:
        """Fetch existing household profile or create initial default."""
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute("SELECT * FROM family_profiles WHERE id = ?", (profile_id,))
            row = cursor.fetchone()
            if not row:
                cursor.execute(
                    """
                    INSERT INTO family_profiles 
                    (id, profile_name, household_members, has_children, has_elderly, has_respiratory_sensitivity, has_outdoor_worker, home_size_sqft, has_air_purifier, kitchen_ventilation_type)
                    VALUES (?, 'My Household', 3, 1, 1, 0, 0, 950.0, 1, 'exhaust_fan')
                    """,
                    (profile_id,)
                )
                conn.commit()
                cursor.execute("SELECT * FROM family_profiles WHERE id = ?", (profile_id,))
                row = cursor.fetchone()

        return self._format_response(row)

    def update_profile(self, profile_id: str, data: FamilyProfileCreate) -> FamilyProfileResponse:
        """Update household preferences."""
        with get_db() as conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO family_profiles 
                (id, profile_name, household_members, has_children, has_elderly, has_respiratory_sensitivity, has_outdoor_worker, home_size_sqft, has_air_purifier, kitchen_ventilation_type, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
                ON CONFLICT(id) DO UPDATE SET
                    profile_name=excluded.profile_name,
                    household_members=excluded.household_members,
                    has_children=excluded.has_children,
                    has_elderly=excluded.has_elderly,
                    has_respiratory_sensitivity=excluded.has_respiratory_sensitivity,
                    has_outdoor_worker=excluded.has_outdoor_worker,
                    home_size_sqft=excluded.home_size_sqft,
                    has_air_purifier=excluded.has_air_purifier,
                    kitchen_ventilation_type=excluded.kitchen_ventilation_type,
                    updated_at=CURRENT_TIMESTAMP
                """,
                (
                    profile_id,
                    data.profile_name,
                    data.household_members,
                    1 if data.has_children else 0,
                    1 if data.has_elderly else 0,
                    1 if data.has_respiratory_sensitivity else 0,
                    1 if data.has_outdoor_worker else 0,
                    data.home_size_sqft,
                    1 if data.has_air_purifier else 0,
                    data.kitchen_ventilation_type,
                )
            )
            conn.commit()
            cursor.execute("SELECT * FROM family_profiles WHERE id = ?", (profile_id,))
            row = cursor.fetchone()

        return self._format_response(row)

    def _format_response(self, row) -> FamilyProfileResponse:
        has_child = bool(row["has_children"])
        has_eld = bool(row["has_elderly"])
        has_resp = bool(row["has_respiratory_sensitivity"])
        has_work = bool(row["has_outdoor_worker"])
        has_pur = bool(row["has_air_purifier"])

        # Determine Tier
        if has_resp or (has_child and has_eld):
            tier = "High Vulnerability (Priority Clean Air Zone Required)"
        elif has_child or has_eld or has_work:
            tier = "Moderate Vulnerability (Sensory & Exposure Precautions)"
        else:
            tier = "Standard Urban Population"

        checklist = [
            "Maintain an airtight door threshold seal at the main entrance using weather-strips or damp towels.",
            "Verify all family members have access to properly sized certified N95 respirators with adjustable nose clips."
        ]
        if has_child:
            checklist.append("Children: Discontinue early morning school outdoor assembly and evening playground visits when AQI > 150.")
            checklist.append("Hydration protocol: Encourage frequent water intake to support respiratory mucociliary clearance.")
        if has_eld:
            checklist.append("Elderly: Avoid early morning walks before 10:00 AM; move morning routines indoors under continuous HEPA filtration.")
        if has_resp:
            checklist.append("Respiratory Care: Ensure prescribed rescue inhalers, spacers, and peak flow meters are stocked (30-day buffer).")
        if has_work:
            checklist.append("Outdoor Commuter/Worker: Wear dual-strap N95 mask; wash face and flush nasal passages with sterile saline upon arriving home.")
        if not has_pur:
            checklist.append("Purification Action: Deploy at least one True HEPA air purifier or build a low-cost DIY Corsi-Rosenthal filter box.")

        indoor_guide = (
            f"For a {row['home_size_sqft']:.0f} sq.ft home with {row['household_members']} members: "
            f"{'Continuous HEPA operation on medium/high speed recommended' if has_pur else 'Immediate deployment of mechanical HEPA filtration advised'}. "
            f"Always operate kitchen {row['kitchen_ventilation_type'].replace('_', ' ')} during cooking."
        )

        commute_guide = [
            "Prioritize underground or rapid rail (Metro) where station and cabin air are actively filtered.",
            "Keep private car ventilation in 'Cabin Recirculation' mode at all times.",
            "Avoid arterial highways during peak stop-and-go congestion hours (08:00 - 10:30, 18:00 - 20:30)."
        ]

        return FamilyProfileResponse(
            id=row["id"],
            profile_name=row["profile_name"],
            household_members=row["household_members"],
            has_children=has_child,
            has_elderly=has_eld,
            has_respiratory_sensitivity=has_resp,
            has_outdoor_worker=has_work,
            home_size_sqft=row["home_size_sqft"],
            has_air_purifier=has_pur,
            kitchen_ventilation_type=row["kitchen_ventilation_type"],
            custom_risk_tier=tier,
            protective_action_checklist=checklist,
            indoor_air_guideline=indoor_guide,
            commute_guidelines=commute_guide
        )
