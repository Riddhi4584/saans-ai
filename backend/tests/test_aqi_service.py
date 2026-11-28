"""Tests for AQI calculation equations, categories, and inversion risk."""

import pytest
from app.services.aqi_service import (
    calculate_us_aqi_pm25,
    calculate_cpcb_aqi_pm25,
    get_aqi_category,
    assess_inversion_risk,
    AQIService
)
from app.schemas.aqi import AQICategory


def test_us_aqi_calculation():
    # Good
    assert calculate_us_aqi_pm25(0.0) == 0
    assert calculate_us_aqi_pm25(10.0) <= 50
    # Moderate
    assert 51 <= calculate_us_aqi_pm25(25.0) <= 100
    # Unhealthy for sensitive
    assert 101 <= calculate_us_aqi_pm25(45.0) <= 150
    # Unhealthy
    assert 151 <= calculate_us_aqi_pm25(100.0) <= 200
    # Very unhealthy
    assert 201 <= calculate_us_aqi_pm25(200.0) <= 300
    # Hazardous
    assert calculate_us_aqi_pm25(300.0) >= 301
    assert calculate_us_aqi_pm25(600.0) == 500


def test_cpcb_aqi_calculation():
    assert calculate_cpcb_aqi_pm25(15.0) <= 50
    assert 51 <= calculate_cpcb_aqi_pm25(45.0) <= 100
    assert 101 <= calculate_cpcb_aqi_pm25(75.0) <= 200
    assert 201 <= calculate_cpcb_aqi_pm25(110.0) <= 300
    assert 301 <= calculate_cpcb_aqi_pm25(180.0) <= 400
    assert calculate_cpcb_aqi_pm25(300.0) >= 401


def test_aqi_category_mapping():
    cat, code = get_aqi_category(45)
    assert cat == AQICategory.GOOD
    assert code == "good"

    cat, code = get_aqi_category(125)
    assert cat == AQICategory.SENSITIVE
    assert code == "sensitive"

    cat, code = get_aqi_category(180)
    assert cat == AQICategory.UNHEALTHY
    assert code == "unhealthy"

    cat, code = get_aqi_category(350)
    assert cat == AQICategory.HAZARDOUS
    assert code == "hazardous"


def test_inversion_risk():
    # Low wind + high humidity + low temp = High risk
    risk_high = assess_inversion_risk(temperature=16.0, wind_speed=3.5, humidity=75.0)
    assert "High" in risk_high

    # High wind = Low risk
    risk_low = assess_inversion_risk(temperature=28.0, wind_speed=18.0, humidity=40.0)
    assert "Low" in risk_low


@pytest.mark.asyncio
async def test_aqi_service_fallback():
    service = AQIService()
    # Test query returns valid object even if offline
    res = await service.get_current_aqi(location_name="Delhi NCR, India")
    assert res.aqi_us > 0
    assert res.pollutants.pm2_5 > 0
    assert res.category is not None
    assert res.status_label is not None
