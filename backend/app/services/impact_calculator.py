"""What-If Sustainable Impact Simulator Service.
Computes multi-modal transport emissions (CO2, PM2.5, NOx), financial fuel savings,
and seasonal environmental benefits with full methodology transparency.
"""

from typing import List, Dict, Any
from app.schemas.impact import (
    WhatIfRequest,
    WhatIfResponse,
    AlternativeOption
)

# Standard Emission factors based on ARAI (Automotive Research Association of India) & IPCC guidelines
EMISSION_FACTORS: Dict[str, Dict[str, float]] = {
    "solo_petrol_car": {
        "co2_g_km": 170.0,
        "pm25_mg_km": 25.0,
        "nox_mg_km": 80.0,
        "cost_inr_km": 9.5
    },
    "solo_diesel_car": {
        "co2_g_km": 185.0,
        "pm25_mg_km": 45.0,
        "nox_mg_km": 180.0,
        "cost_inr_km": 8.0
    },
    "petrol_suv": {
        "co2_g_km": 240.0,
        "pm25_mg_km": 35.0,
        "nox_mg_km": 110.0,
        "cost_inr_km": 13.0
    },
    "two_wheeler_ice": {
        "co2_g_km": 45.0,
        "pm25_mg_km": 18.0,
        "nox_mg_km": 50.0,
        "cost_inr_km": 2.8
    },
    "carpool_3_people": {
        "co2_g_km": 56.7,
        "pm25_mg_km": 8.3,
        "nox_mg_km": 26.7,
        "cost_inr_km": 3.2
    },
    "electric_car": {
        "co2_g_km": 48.0,
        "pm25_mg_km": 8.0,
        "nox_mg_km": 5.0,
        "cost_inr_km": 2.2
    },
    "electric_two_wheeler": {
        "co2_g_km": 12.0,
        "pm25_mg_km": 3.0,
        "nox_mg_km": 1.0,
        "cost_inr_km": 0.6
    },
    "cng_city_bus": {
        "co2_g_km": 28.0,
        "pm25_mg_km": 4.0,
        "nox_mg_km": 22.0,
        "cost_inr_km": 1.5
    },
    "electric_metro_rail": {
        "co2_g_km": 14.0,
        "pm25_mg_km": 1.2,
        "nox_mg_km": 2.0,
        "cost_inr_km": 2.0
    },
    "bicycle": {
        "co2_g_km": 0.0,
        "pm25_mg_km": 0.0,
        "nox_mg_km": 0.0,
        "cost_inr_km": 0.0
    }
}


class ImpactCalculatorService:
    """Calculates multimodal environmental emissions and comparative what-if scenarios."""

    def calculate_simulation(self, req: WhatIfRequest) -> WhatIfResponse:
        total_weekly_km = req.one_way_distance_km * 2 * req.round_trips_per_week
        season_multiplier = req.weeks_in_smog_season

        base_key = req.baseline_mode if req.baseline_mode in EMISSION_FACTORS else "solo_petrol_car"
        base_factors = EMISSION_FACTORS[base_key]

        # Baseline per week
        base_co2_kg = round((base_factors["co2_g_km"] * total_weekly_km) / 1000.0, 2)
        base_pm25_g = round((base_factors["pm25_mg_km"] * total_weekly_km) / 1000.0, 2)
        base_nox_g = round((base_factors["nox_mg_km"] * total_weekly_km) / 1000.0, 2)
        base_cost = round(base_factors["cost_inr_km"] * total_weekly_km, 0)

        # Alternative targets to compare
        target_alternatives = [
            ("electric_metro_rail", "Electric Metro Rail", "High (Filtered Cabins)", "Ideal for distances > 5 km. Avoids roadway particulate exposure completely."),
            ("carpool_3_people", "Carpool (3 Passengers)", "Moderate", "Reduces per-passenger emissions by 67% without changing travel comfort."),
            ("electric_car", "Electric Car (EV)", "Moderate", "Zero direct tailpipe emissions in congested residential street corridors."),
            ("electric_two_wheeler", "Electric Scooter (EV)", "Requires N95 Mask", "Ultra-low lifecycle footprint (12g CO2/km); wear respirator during winter."),
            ("cng_city_bus", "CNG Public Bus", "Moderate", "High-capacity transit sharing lowers per-passenger tailpipe emissions.")
        ]

        # If commute is short (< 8km), also add bicycle option
        if req.one_way_distance_km <= 8.0:
            target_alternatives.append(
                ("bicycle", "Bicycle (Active Transit)", "High Cardio (Only when AQI < 100)", "Zero carbon emissions. Only recommended during afternoon low-smog windows.")
            )

        alt_options: List[AlternativeOption] = []
        for mode_key, name, health_score, practicality in target_alternatives:
            factors = EMISSION_FACTORS[mode_key]
            co2_kg = round((factors["co2_g_km"] * total_weekly_km) / 1000.0, 2)
            pm25_g = round((factors["pm25_mg_km"] * total_weekly_km) / 1000.0, 2)
            nox_g = round((factors["nox_mg_km"] * total_weekly_km) / 1000.0, 2)
            cost_inr = round(factors["cost_inr_km"] * total_weekly_km, 0)

            co2_savings_wk = round(max(0.0, base_co2_kg - co2_kg), 2)
            pm25_savings_wk = round(max(0.0, base_pm25_g - pm25_g), 2)
            co2_season_savings = round(co2_savings_wk * season_multiplier, 1)
            pm25_season_savings = round(pm25_savings_wk * season_multiplier, 1)
            cost_savings_wk = round(max(0.0, base_cost - cost_inr), 0)

            alt_options.append(
                AlternativeOption(
                    mode_key=mode_key,
                    mode_name=name,
                    co2_kg_per_week=co2_kg,
                    pm25_g_per_week=pm25_g,
                    nox_g_per_week=nox_g,
                    co2_savings_kg_per_week=co2_savings_wk,
                    pm25_savings_g_per_week=pm25_savings_wk,
                    co2_season_savings_kg=co2_season_savings,
                    pm25_season_savings_g=pm25_season_savings,
                    cost_inr_per_week=cost_inr,
                    cost_savings_inr_per_week=cost_savings_wk,
                    health_benefit_score=health_score,
                    practicality_notes=practicality
                )
            )

        best_choice = "Electric Metro Rail"
        return WhatIfResponse(
            baseline_summary=f"{base_key.replace('_', ' ').title()} ({total_weekly_km:.1f} km/week across {req.round_trips_per_week} round trips)",
            baseline_co2_kg_per_week=base_co2_kg,
            baseline_pm25_g_per_week=base_pm25_g,
            baseline_nox_g_per_week=base_nox_g,
            total_km_per_week=total_weekly_km,
            alternatives=alt_options,
            best_recommendation=(
                f"Switching from {base_key.replace('_', ' ')} to {best_choice} saves {alt_options[0].co2_savings_kg_per_week:.1f} kg CO2 "
                f"and ₹{alt_options[0].cost_savings_inr_per_week:.0f} per week, preventing {alt_options[0].pm25_season_savings_g:.1f}g of fine toxic particulates over the 12-week winter season."
            ),
            calculation_methodology=(
                "Emissions are modeled using standard passenger-kilometer emission factors: "
                "Emissions = Distance_km * Factor_per_km * Trips. Baseline comparison subtracts candidate mode emissions "
                "from private vehicle tailpipe and power grid upstream benchmarks."
            ),
            emission_factors_used=EMISSION_FACTORS
        )
