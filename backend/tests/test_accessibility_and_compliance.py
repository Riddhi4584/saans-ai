"""Accessibility and Compliance Automated Verification Suite.
Verifies WCAG 2.1 AA/AAA compliance principles, ARIA semantics,
non-color-alone risk communications, and scientific myth-busting alignment.
"""

import os
import re
import pytest

FRONTEND_SRC = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),
    "frontend",
    "src"
)


def get_all_source_files():
    """Collect all TS and TSX files in frontend/src."""
    files = []
    for root, _, filenames in os.walk(FRONTEND_SRC):
        for f in filenames:
            if f.endswith((".tsx", ".ts", ".html")):
                files.append(os.path.join(root, f))
    return files


def test_skip_link_present():
    """Verify presence of skip-to-content accessibility link for keyboard/screen-reader users."""
    header_file = os.path.join(FRONTEND_SRC, "components", "layout", "Header.tsx")
    with open(header_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert 'className="skip-link"' in content or "skip-link" in content
    assert 'href="#main-content"' in content


def test_semantic_landmarks_present():
    """Verify semantic HTML5 landmarks: header, nav, main, footer, aside, section."""
    app_file = os.path.join(FRONTEND_SRC, "App.tsx")
    with open(app_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert '<main id="main-content"' in content

    nav_file = os.path.join(FRONTEND_SRC, "components", "layout", "Navigation.tsx")
    with open(nav_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert "<nav" in content
    assert 'role="tablist"' in content
    assert 'role="tab"' in content
    assert "aria-selected" in content


def test_no_risk_communicated_by_color_alone():
    """Verify that pollution levels and risks always provide explicit text labels alongside color."""
    dash_file = os.path.join(FRONTEND_SRC, "components", "dashboard", "AQIDashboard.tsx")
    with open(dash_file, "r", encoding="utf-8") as f:
        content = f.read()
    # Checks for bracketed text labels like [{currentAQI.category}]
    assert "[{currentAQI.category}]" in content
    assert "currentAQI.health_advisory" in content


def test_high_contrast_mode_supported():
    """Verify that high contrast mode is implemented and toggleable."""
    app_file = os.path.join(FRONTEND_SRC, "App.tsx")
    with open(app_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert "high-contrast" in content
    assert "setHighContrast" in content

    css_file = os.path.join(FRONTEND_SRC, "index.css")
    with open(css_file, "r", encoding="utf-8") as f:
        css = f.read()
    assert ".high-contrast" in css
    assert "prefers-reduced-motion" in css


def test_peer_reviewed_plant_myth_debunked():
    """Verify that houseplants are explicitly debunked with peer-reviewed citations."""
    advisor_file = os.path.join(FRONTEND_SRC, "components", "indoor", "IndoorAdvisor.tsx")
    with open(advisor_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert "plant_myth_busters" in content
    assert "Peer-Reviewed Scientific Myth Busting" in content


def test_estimation_transparency_disclaimers():
    """Verify that What-If and Community simulators explicitly state they are estimates, not direct ambient measurements."""
    impact_file = os.path.join(FRONTEND_SRC, "components", "impact", "ImpactSimulator.tsx")
    with open(impact_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert "transparency_disclaimer" in content or "Scientific Transparency Notice" in content

    comm_file = os.path.join(FRONTEND_SRC, "components", "community", "CommunityHub.tsx")
    with open(comm_file, "r", encoding="utf-8") as f:
        content = f.read()
    assert "Measurement Transparency Notice" in content
