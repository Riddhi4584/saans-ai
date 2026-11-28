"""Tests for Daily Routine Optimizer."""

from app.services.routine_optimizer import RoutineOptimizerService
from app.schemas.planner import RoutineRequest


def test_routine_optimization_morning_inversion_shift():
    service = RoutineOptimizerService()
    req = RoutineRequest(
        target_date="2026-11-20",
        location_name="Delhi NCR",
        commute_mode="car",
        commute_time_start="08:30",
        commute_distance_km=15.0,
        outdoor_activity_type="morning_jog",
        outdoor_activity_time="07:00",
        has_vulnerable_members=True
    )
    res = service.optimize_routine(req, current_aqi=260)
    assert res.exposure_reduction_pct > 0
    assert res.baseline_exposure_index > res.optimized_exposure_index
    # Check that morning jog is shifted or flagged as high risk
    jog_block = next((b for b in res.schedule if "jog" in b.activity_name.lower()), None)
    assert jog_block is not None
    assert jog_block.exposure_risk == "Severe"
    assert "indoor" in jog_block.optimized_action.lower() or "reschedule" in jog_block.optimized_action.lower()


def test_routine_transit_recommendation():
    service = RoutineOptimizerService()
    req = RoutineRequest(
        target_date="2026-11-20",
        commute_mode="car",
        commute_distance_km=20.0
    )
    res = service.optimize_routine(req, current_aqi=180)
    commute_block = next((b for b in res.schedule if "commute" in b.activity_name.lower()), None)
    assert commute_block is not None
    assert "metro" in commute_block.optimized_action.lower() or "carpool" in commute_block.optimized_action.lower()
    assert res.estimated_emissions_saved_co2_kg > 0
