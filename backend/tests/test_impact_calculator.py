"""Tests for What-If Multimodal Impact Simulator."""

from app.services.impact_calculator import ImpactCalculatorService
from app.schemas.impact import WhatIfRequest


def test_what_if_simulation_car_to_metro():
    service = ImpactCalculatorService()
    req = WhatIfRequest(
        baseline_mode="solo_petrol_car",
        one_way_distance_km=15.0,
        round_trips_per_week=5,
        weeks_in_smog_season=12
    )
    res = service.calculate_simulation(req)
    # 15km * 2 * 5 = 150 km per week
    assert res.total_km_per_week == 150.0
    assert res.baseline_co2_kg_per_week > 20.0
    assert res.baseline_pm25_g_per_week > 3.0

    metro = next((a for a in res.alternatives if a.mode_key == "electric_metro_rail"), None)
    assert metro is not None
    assert metro.co2_savings_kg_per_week > 15.0
    assert metro.co2_season_savings_kg == round(metro.co2_savings_kg_per_week * 12, 1)
    assert metro.cost_savings_inr_per_week > 500.0


def test_what_if_bicycle_option_for_short_trips():
    service = ImpactCalculatorService()
    req = WhatIfRequest(
        baseline_mode="two_wheeler_ice",
        one_way_distance_km=4.0,
        round_trips_per_week=5
    )
    res = service.calculate_simulation(req)
    bike = next((a for a in res.alternatives if a.mode_key == "bicycle"), None)
    assert bike is not None
    assert bike.co2_kg_per_week == 0.0
