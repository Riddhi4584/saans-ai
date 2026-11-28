"""Indoor Air Quality Advisor Service.
Calculates HEPA Clean Air Delivery Rate (CADR), room air changes per hour (ACH),
cooking emission mitigation, and peer-reviewed myth debunking.
"""

from typing import List
from app.schemas.indoor import (
    IndoorAssessmentRequest,
    IndoorAssessmentResponse,
    CADRAnalysis,
    MythBuster
)


class IndoorAdvisorService:
    """Evaluates indoor environments, purifier sizing, and pollutant sources."""

    def assess_room(self, req: IndoorAssessmentRequest) -> IndoorAssessmentResponse:
        volume_cuft = req.room_length_ft * req.room_width_ft * req.ceiling_height_ft
        volume_m3 = round(volume_cuft * 0.0283168, 2)

        # Target ACH for heavy ambient pollution is 4.8 to 5.0 ACH
        target_ach = 5.0
        recommended_cadr_cfm = round((volume_cuft * target_ach) / 60.0, 1)

        current_ach = 0.0
        if req.current_purifier_cadr_cfm > 0:
            current_ach = round((req.current_purifier_cadr_cfm * 60.0) / volume_cuft, 2)

        is_adequate = current_ach >= (target_ach * 0.85)
        adequacy_pct = min(100.0, round((current_ach / target_ach) * 100.0, 1)) if target_ach > 0 else 0.0

        cadr_analysis = CADRAnalysis(
            room_volume_m3=volume_m3,
            room_volume_cuft=round(volume_cuft, 1),
            target_ach=target_ach,
            recommended_cadr_cfm=recommended_cadr_cfm,
            current_ach=current_ach,
            is_adequate=is_adequate,
            adequacy_percentage=adequacy_pct
        )

        # Indoor PM2.5 estimation model
        # Base infiltration factor without purifier is ~55-70% of outdoor AQI in Indian masonry homes
        infiltration_ratio = 0.60
        if req.has_kitchen_exhaust and req.exhaust_used_consistently:
            exhaust_mitigation = 0.85
        else:
            exhaust_mitigation = 1.25

        combustion_penalty = len(req.indoor_combustion_items) * 35.0  # µg/m3 per combustion source

        if current_ach >= target_ach:
            purifier_reduction = 0.80
        elif current_ach > 0:
            purifier_reduction = 0.80 * (current_ach / target_ach)
        else:
            purifier_reduction = 0.0

        estimated_indoor_pm25 = max(
            15.0,
            round(((req.outdoor_aqi * 0.65 * infiltration_ratio * exhaust_mitigation) + combustion_penalty) * (1.0 - purifier_reduction), 1)
        )

        # Risk level determination
        if estimated_indoor_pm25 < 35.0:
            risk_tier = "Low"
        elif estimated_indoor_pm25 < 75.0:
            risk_tier = "Moderate"
        elif estimated_indoor_pm25 < 150.0:
            risk_tier = "High"
        else:
            risk_tier = "Critical"

        # Cooking smoke controls
        cooking_controls = [
            "Switch on the kitchen exhaust/chimney 2 minutes BEFORE igniting burners to establish airflow draft.",
            "Keep kitchen windows and doors to bedrooms strictly closed during cooking to prevent particle migration.",
            "Cover pans with fitted lids while sauteing or deep frying to contain aerosolized cooking oils.",
            "Run exhaust for at least 15 minutes AFTER cooking finishes until fine aerosol clears."
        ]
        if req.cooking_fuel in ["biomass", "kerosene"]:
            cooking_controls.insert(
                0,
                "URGENT: Biomass/kerosene combustion indoors releases dangerous levels of carbon monoxide and polycyclic aromatic hydrocarbons. Transition immediately to electric induction cooking or clean LPG."
            )

        # Combustion warnings
        combustion_warnings = []
        if req.indoor_combustion_items:
            for item in req.indoor_combustion_items:
                if "incense" in item or "agarbatti" in item or "dhoop" in item:
                    combustion_warnings.append(
                        "Burning incense sticks (agarbatti/dhoop) releases benzene, formaldehyde, and dense PM2.5 spikes exceeding 300 µg/m³ in enclosed rooms. Eliminate burning or switch to LED/electric alternatives."
                    )
                elif "coil" in item:
                    combustion_warnings.append(
                        "One burning mosquito coil releases particulate matter equivalent to approximately 75-100 cigarettes. Replace coils with window mesh screens, electric vaporizers, or bed nets."
                    )
                elif "candle" in item:
                    combustion_warnings.append(
                        "Paraffin wax candles emit volatile alkanes and soot. Use unscented beeswax, soy wax, or electric lights."
                    )
        else:
            combustion_warnings.append("Excellent: Zero indoor combustion sources detected. Maintain this policy during winter.")

        # Ventilation protocol
        ventilation_protocol = [
            "Keep all street-facing exterior windows sealed during nocturnal & morning inversion hours (06:00 - 10:00).",
            "Perform brief 'air flushing' for 15 minutes between 13:30 and 14:30 when ambient air quality is at its daily best.",
            "Check door perimeter gaskets; install rubber weather-strips or door draft stoppers at main entrance gaps."
        ]

        # Low-cost DIY measures
        low_cost_measures = [
            "Corsi-Rosenthal Box (DIY HEPA alternative): Attach four standard MERV-13 furnace filters to a 20-inch box fan with duct tape. Provides 250-400 CFM clean air delivery rate at 20% the cost of commercial purifiers.",
            "Damp Towel Sealing: Place damp towels along lower gaps of doors facing external corridors or balconies during severe smog spikes.",
            "Wet Microfiber Dusting: Never dry sweep or vacuum with non-HEPA vacuums (which resuspends settled sub-micron dust). Use damp microfiber cloths for surface cleaning.",
            "Split-AC Filter Upgrade: Upgrade internal washable mesh screens with electrostatic PM2.5 pre-filter sheets to supplement room filtration."
        ]

        # Myth Busters (Peer-reviewed)
        myth_busters = [
            MythBuster(
                claim="Houseplants (Snake plant, Areca palm, Spider plant) purify indoor air and remove severe smog particles.",
                scientific_verdict="FALSE / SCIENTIFICALLY REFUTED",
                explanation=(
                    "Peer-reviewed research in the Journal of Exposure Science (Cummings & Waring, 2020) demonstrated that "
                    "houseplants have virtually zero capacity to filter particulate matter (PM2.5) or dilute VOCs in real homes. "
                    "The 1989 NASA chamber experiment used sealed micro-chambers with forced root-carbon fans that do not replicate real rooms. "
                    "You would need between 10 to 1,000 plants per square meter to match a single basic room air exchange."
                ),
                peer_reviewed_source="Cummings & Waring (2020), Nature Journal of Exposure Science & Environmental Epidemiology"
            ),
            MythBuster(
                claim="Cloth masks or handkerchiefs protect respiratory health when commuting in smog.",
                scientific_verdict="FALSE / DANGEROUS ILLUSION",
                explanation=(
                    "Sub-micron PM2.5 particles easily penetrate the weave of woven cotton cloth, providing only 10% to 20% filtration efficiency. "
                    "Only certified N95, FFP2, or KF94 respirators featuring meltblown electrostatic non-woven microfibers and an airtight facial seal block >95% of fine particulate matter."
                ),
                peer_reviewed_source="US National Institute for Occupational Safety and Health (NIOSH) & WHO Respiratory Standards"
            )
        ]

        return IndoorAssessmentResponse(
            room_name=req.room_name,
            overall_indoor_risk=risk_tier,
            cadr_analysis=cadr_analysis,
            ventilation_protocol=ventilation_protocol,
            cooking_smoke_controls=cooking_controls,
            combustion_hazard_warnings=combustion_warnings,
            low_cost_diy_measures=low_cost_measures,
            plant_myth_busters=myth_busters,
            estimated_indoor_pm25_ugm3=estimated_indoor_pm25
        )
