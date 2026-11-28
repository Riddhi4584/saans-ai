"""Tests for Indoor Air Quality Advisor CADR physics and hazard logic."""

from app.services.indoor_advisor import IndoorAdvisorService
from app.schemas.indoor import IndoorAssessmentRequest


def test_cadr_calculation_adequate():
    service = IndoorAdvisorService()
    # Room: 15 x 12 x 10 = 1800 cu ft
    # Target CADR at 5 ACH = 1800 * 5 / 60 = 150 CFM
    req = IndoorAssessmentRequest(
        room_name="Master Bedroom",
        room_length_ft=15.0,
        room_width_ft=12.0,
        ceiling_height_ft=10.0,
        occupants=2,
        current_purifier_cadr_cfm=160.0,
        outdoor_aqi=220
    )
    res = service.assess_room(req)
    assert res.cadr_analysis.room_volume_cuft == 1800.0
    assert res.cadr_analysis.recommended_cadr_cfm == 150.0
    assert res.cadr_analysis.current_ach >= 5.0
    assert res.cadr_analysis.is_adequate is True
    assert res.overall_indoor_risk in ["Low", "Moderate"]


def test_cadr_calculation_inadequate_and_combustion():
    service = IndoorAdvisorService()
    # Large living room with no purifier and burning incense
    req = IndoorAssessmentRequest(
        room_name="Living Hall",
        room_length_ft=25.0,
        room_width_ft=20.0,
        ceiling_height_ft=10.0,
        current_purifier_cadr_cfm=0.0,
        indoor_combustion_items=["incense_agarbatti", "mosquito_coils"],
        outdoor_aqi=320
    )
    res = service.assess_room(req)
    assert res.cadr_analysis.is_adequate is False
    assert res.overall_indoor_risk in ["High", "Critical"]
    assert any("incense" in w.lower() for w in res.combustion_hazard_warnings)
    assert any("mosquito coil" in w.lower() for w in res.combustion_hazard_warnings)


def test_plant_myth_busting():
    service = IndoorAdvisorService()
    req = IndoorAssessmentRequest()
    res = service.assess_room(req)
    assert len(res.plant_myth_busters) >= 1
    myth = res.plant_myth_busters[0]
    assert "houseplants" in myth.claim.lower()
    assert "refuted" in myth.scientific_verdict.lower() or "false" in myth.scientific_verdict.lower()
    assert "Cummings & Waring" in myth.peer_reviewed_source
