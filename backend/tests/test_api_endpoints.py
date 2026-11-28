"""End-to-end API integration tests for all SAANS AI routes using FastAPI TestClient."""

import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)


def test_health_check():
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["database"] == "connected"


def test_security_headers():
    response = client.get("/api/v1/health")
    assert response.headers.get("x-frame-options") == "DENY"
    assert response.headers.get("x-content-type-options") == "nosniff"


def test_aqi_current_endpoint():
    response = client.get("/api/v1/aqi/current?location_name=Delhi%20NCR")
    assert response.status_code == 200
    data = response.json()
    assert "aqi_us" in data
    assert "pollutants" in data
    assert "status_label" in data


def test_aqi_forecast_endpoint():
    response = client.get("/api/v1/aqi/forecast?location_name=Delhi%20NCR")
    assert response.status_code == 200
    data = response.json()
    assert len(data["forecasts"]) > 0
    assert "best_outdoor_window" in data


def test_aqi_locations_endpoint():
    response = client.get("/api/v1/aqi/locations?query=delhi")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) > 0


def test_planner_optimize_endpoint():
    payload = {
        "target_date": "2026-11-20",
        "location_name": "Delhi NCR",
        "commute_mode": "car",
        "commute_time_start": "08:30",
        "commute_distance_km": 14.0,
        "has_vulnerable_members": True
    }
    response = client.post("/api/v1/planner/optimize", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "exposure_reduction_pct" in data
    assert len(data["schedule"]) > 0


def test_indoor_assess_endpoint():
    payload = {
        "room_name": "Living Room",
        "room_length_ft": 18.0,
        "room_width_ft": 14.0,
        "ceiling_height_ft": 10.0,
        "current_purifier_cadr_cfm": 200.0,
        "outdoor_aqi": 240
    }
    response = client.post("/api/v1/indoor/assess", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "cadr_analysis" in data
    assert len(data["plant_myth_busters"]) > 0


def test_chat_query_endpoint():
    payload = {
        "message": "How can I improve my home's indoor air quality?",
        "location_name": "Delhi NCR",
        "current_aqi": 220
    }
    response = client.post("/api/v1/chat/query", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "reply" in data
    assert len(data["grounded_citations"]) > 0


def test_impact_simulate_endpoint():
    payload = {
        "baseline_mode": "solo_petrol_car",
        "one_way_distance_km": 16.0,
        "round_trips_per_week": 5,
        "weeks_in_smog_season": 12
    }
    response = client.post("/api/v1/impact/simulate", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert len(data["alternatives"]) > 0
    assert "calculation_methodology" in data


def test_family_profile_lifecycle():
    # GET
    res_get = client.get("/api/v1/family/profile")
    assert res_get.status_code == 200
    # PUT
    payload = {
        "profile_name": "Sharma Residence",
        "household_members": 4,
        "has_children": True,
        "has_elderly": True,
        "has_respiratory_sensitivity": True,
        "has_outdoor_worker": False,
        "home_size_sqft": 1200.0,
        "has_air_purifier": True,
        "kitchen_ventilation_type": "electric_chimney"
    }
    res_put = client.put("/api/v1/family/profile", json=payload)
    assert res_put.status_code == 200
    data = res_put.json()
    assert data["profile_name"] == "Sharma Residence"
    assert "High Vulnerability" in data["custom_risk_tier"]


def test_community_endpoints():
    # Overview
    res_ov = client.get("/api/v1/community/overview")
    assert res_ov.status_code == 200
    data = res_ov.json()
    assert len(data["challenges"]) > 0

    # Log action
    action_payload = {
        "challenge_id": data["challenges"][0]["id"],
        "action_type": "metro_commute",
        "description": "Took Blue Line Metro for 18km round trip",
        "user_pseudonym": "TestUser"
    }
    res_act = client.post("/api/v1/community/actions", json=action_payload)
    assert res_act.status_code == 200
    act_data = res_act.json()
    assert act_data["co2_saved_kg"] > 0


def test_input_validation_rejections():
    # Invalid coordinates (latitude > 90)
    response = client.get("/api/v1/aqi/current?latitude=999.0&longitude=0.0")
    assert response.status_code == 422

    # Empty chat message
    response = client.post("/api/v1/chat/query", json={"message": ""})
    assert response.status_code == 422
