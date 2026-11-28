"""AI Daily Routine Planner & Exposure Optimization Service.
Optimizes everyday schedules, commute timing, and ventilation based on diurnal pollution patterns.
"""

from typing import List
from datetime import datetime
from app.schemas.planner import (
    RoutineRequest,
    RoutineResponse,
    ScheduleBlock,
    SustainableActionItem,
)


class RoutineOptimizerService:
    """Calculates exposure-reduction routines and sustainable alternatives."""

    def optimize_routine(self, req: RoutineRequest, current_aqi: int = 240) -> RoutineResponse:
        schedule: List[ScheduleBlock] = []
        baseline_score = 75
        optimized_score = 32
        emissions_saved_co2 = 0.0

        # Morning Outdoor Exercise block
        if req.outdoor_activity_type and req.outdoor_activity_type != "none":
            act_name = req.outdoor_activity_type.replace("_", " ").title()
            act_time = req.outdoor_activity_time or "07:00"
            hour = int(act_time.split(":")[0]) if ":" in act_time else 7

            if 5 <= hour <= 9 and current_aqi > 100:
                schedule.append(
                    ScheduleBlock(
                        time_window=f"{act_time} - {hour+1:02d}:00",
                        activity_name=f"Outdoor {act_name}",
                        original_action=f"Outdoor {act_name} at {act_time}",
                        optimized_action=f"Shift to indoor workout with HEPA purifier, or reschedule to 15:00 - 16:00",
                        aqi_forecast_level=int(current_aqi * 1.3),
                        exposure_risk="Severe",
                        emission_impact="Neutral",
                        scientific_rationale="Early morning winter inversion traps fine particulates (PM2.5) near the ground. Heavy aerobic inhalation increases alveolar particulate deposition by 5x-8x."
                    )
                )
                baseline_score += 15
                optimized_score -= 10
            else:
                schedule.append(
                    ScheduleBlock(
                        time_window=f"{act_time} - {hour+1:02d}:00",
                        activity_name=f"Outdoor {act_name}",
                        original_action=f"Outdoor {act_name} at {act_time}",
                        optimized_action=f"Proceed with moderate intensity; wear N95 mask if AQI > 150",
                        aqi_forecast_level=current_aqi,
                        exposure_risk="Moderate",
                        emission_impact="Neutral",
                        scientific_rationale="Mid-day solar radiation warms the surface layer, dissipating local particulate concentrations."
                    )
                )

        # Morning Commute block
        c_start = req.commute_time_start or "08:30"
        c_hour = int(c_start.split(":")[0]) if ":" in c_start else 8
        c_mode = req.commute_mode.lower()
        dist = req.commute_distance_km

        if c_mode in ["car", "two_wheeler", "solo_petrol_car"]:
            opt_mode = "Electric Metro Rail or Shared EV Carpool"
            emissions_saved_co2 += round(dist * 0.155, 2)
            c_rationale = (
                f"Switching {dist} km from single-occupancy vehicle to Metro avoids approx. {dist * 0.155:.2f} kg CO2 "
                "and cuts direct in-traffic NO2 & PM2.5 inhalation by over 65%."
            )
            opt_action = f"Take Metro/Rail. If driving, set AC to 'Cabin Recirculation' and depart 30 mins earlier ({c_hour-1:02d}:45)"
            risk = "High" if c_mode == "two_wheeler" else "Moderate"
        elif c_mode in ["metro", "bus"]:
            opt_mode = "Public Transit (Already optimal)"
            opt_action = "Maintain public transit route; wear certified N95 mask on transit platforms"
            c_rationale = "Metro cabins provide filtered air compared to street-level roadway exhaust."
            risk = "Low"
            optimized_score -= 8
        else:
            opt_mode = "Active Commute"
            opt_action = "If cycling/walking, wear airtight N95 respirator and avoid major vehicular arterial corridors"
            c_rationale = "Roadside particulate plumes within 100m of highways contain high black carbon and ultrafine heavy metal particles."
            risk = "High" if current_aqi > 150 else "Moderate"

        schedule.append(
            ScheduleBlock(
                time_window=f"{c_start} - {c_hour+1:02d}:15",
                activity_name="Morning Commute",
                original_action=f"{req.commute_mode.title()} commute ({dist} km)",
                optimized_action=opt_action,
                aqi_forecast_level=int(current_aqi * 1.15),
                exposure_risk=risk,
                emission_impact=f"Avoids {dist * 0.155:.2f} kg CO2 if choosing Metro" if c_mode in ["car", "two_wheeler"] else "Low Emission",
                scientific_rationale=c_rationale
            )
        )

        # Midday Home/Office Ventilation window
        schedule.append(
            ScheduleBlock(
                time_window="13:30 - 15:00",
                activity_name="Natural Ventilation & Air Exchange",
                original_action="Windows kept arbitrarily closed or open all day",
                optimized_action="Open cross-ventilation windows briefly for 15-20 minutes, then seal and run air purifier on high",
                aqi_forecast_level=int(current_aqi * 0.72),
                exposure_risk="Low",
                emission_impact="Passive energy saving",
                scientific_rationale="Peak thermal convection dilutes ambient pollutants; indoor CO2 levels built up overnight require brief purge to prevent cognitive fatigue."
            )
        )

        # Evening Commute
        if req.has_return_commute:
            ret_start = req.commute_return_start or "17:30"
            ret_hour = int(ret_start.split(":")[0]) if ":" in ret_start else 17
            schedule.append(
                ScheduleBlock(
                    time_window=f"{ret_start} - {ret_hour+1:02d}:15",
                    activity_name="Evening Return Commute",
                    original_action=f"Return commute via {req.commute_mode.title()}",
                    optimized_action="Depart before 17:00 or after 19:30 to avoid evening rush-hour smog stagnation peak",
                    aqi_forecast_level=int(current_aqi * 1.25),
                    exposure_risk="High",
                    emission_impact=f"Avoids stop-and-go congestion fuel waste",
                    scientific_rationale="Evening traffic peaks coincide with decreasing ambient temperature, recreating ground-level smog traps."
                )
            )

        # Evening Household Routine
        schedule.append(
            ScheduleBlock(
                time_window="19:30 - 21:00",
                activity_name="Kitchen & Indoor Preparation",
                original_action="Cooking dinner and evening routines",
                optimized_action="Turn on high-power kitchen exhaust fan prior to cooking; close kitchen doors to living areas; do not burn incense/dhoop",
                aqi_forecast_level=current_aqi,
                exposure_risk="Moderate",
                emission_impact="Reduces indoor ultrafine particle spikes by up to 70%",
                scientific_rationale="Cooking emissions (deep frying, oil smoke) release volatile organic compounds and fine particulates comparable to heavy road traffic in enclosed spaces."
            )
        )

        # Daily Sustainable Actions
        sustainable_actions = [
            SustainableActionItem(
                title="Public Metro or EV Carpool Commute",
                impact_co2_kg=round(dist * 0.155 * 2, 2),
                impact_pm25_g=round(dist * 0.025 * 2, 2),
                difficulty="Moderate",
                description="Replace private vehicle commute with metro or 3-person carpool for today's journey."
            ),
            SustainableActionItem(
                title="Zero-Idling Traffic Discipline",
                impact_co2_kg=0.45,
                impact_pm25_g=0.08,
                difficulty="Easy",
                description="Switch off engine at traffic signals with countdowns exceeding 15 seconds."
            ),
            SustainableActionItem(
                title="Combustion-Free Evening",
                impact_co2_kg=0.20,
                impact_pm25_g=1.20,
                difficulty="Easy",
                description="Refrain from burning agarbatti, mosquito coils, or waste; use electric or screened physical deterrents."
            )
        ]

        # Calculate exposure reduction percentage
        if baseline_score <= 0:
            baseline_score = 50
        optimized_score = min(optimized_score, baseline_score - 15)
        reduction_pct = round(((baseline_score - optimized_score) / baseline_score) * 100, 1)

        gear = ["Certified N95 / FFP2 Respirator (with nose clip)"]
        if current_aqi > 200:
            gear.append("Wrap-around glasses/protective eyewear for two-wheeler commutes")
            gear.append("HEPA cabin air filter for passenger vehicle")

        return RoutineResponse(
            target_date=req.target_date,
            location_name=req.location_name,
            baseline_exposure_index=baseline_score,
            optimized_exposure_index=optimized_score,
            exposure_reduction_pct=reduction_pct,
            estimated_emissions_saved_co2_kg=emissions_saved_co2,
            protective_gear_needed=gear,
            safe_outdoor_windows=["13:00 - 15:30 (solar thermal mixing)"],
            unsafe_inversion_windows=["06:30 - 09:30 (morning inversion)", "18:00 - 21:30 (evening traffic stagnation)"],
            window_ventilation_windows=["14:00 - 14:30 (peak temperature & wind dispersion)"],
            schedule=schedule,
            daily_sustainable_actions=sustainable_actions,
            explanation=(
                f"By rescheduling outdoor exertion to mid-afternoon, timing the commute outside peak stagnation hours, "
                f"and actively suppressing indoor cooking particulate buildup, total respiratory particulate exposure is reduced by {reduction_pct}%."
            )
        )
