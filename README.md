# SAANS AI — Urban Air Quality Intelligence Assistant

> **Breathe Smarter. Live Healthier. Build Cleaner Communities.**  
> *Developed for Challenge 6: Urban Air Quality Assistant*

---

## 1. Executive Summary & Objective

**SAANS AI** (*Saans* meaning *Breath* in Hindi) is a production-grade, GenAI-powered environmental intelligence platform engineered from absolute zero. It empowers urban families, vulnerable individuals, commuters, and civic groups navigating severe winter smog and chronic air pollution to transform atmospheric science into actionable daily decisions.

Unlike generic AQI trackers or static informational dashboards, SAANS AI integrates:
1. **Real-time atmospheric telemetry** from open global reanalysis and diffusion models (Open-Meteo & Copernicus Atmosphere Monitoring Service).
2. **Context-aware AI daily routine optimization** that reschedules outdoor exertion away from morning boundary-layer inversion peaks.
3. **Indoor air quality physics & CADR sizing** based on ASHRAE 62.2 standards, with peer-reviewed myth debunking (e.g. refuting claims regarding houseplants filtering smog).
4. **Retrieval-Augmented Generation (RAG) Conversational Assistant** grounded in WHO, US EPA, CPCB, and Lancet Commission scientific standards.
5. **What-If Multimodal Impact Simulator** with transparent mathematical emission factor calculations (IPCC & ARAI).
6. **Family Safety Mode** that customizes protective household checklists without storing sensitive medical PII.
7. **Community Sustainability Action Hub** logging collective citizen-driven emissions savings with distinct audit attribution.

---

## 2. System Architecture

```
                                  [ User Browser ]
                                         │
                   ┌─────────────────────┴─────────────────────┐
                   │                                           │
          [ React 19 Frontend ]                       [ REST API Clients ]
      (TypeScript, Tailwind CSS,                   (Mobile, Civic Apps, Tools)
       Recharts, WCAG AAA A11y)                                │
                   │                                           │
                   └─────────────────────┬─────────────────────┘
                                         │ HTTP / JSON
                                         ▼
                   ┌───────────────────────────────────────────┐
                   │           FastAPI ASGI Gateway            │
                   │  - SecurityHeadersMiddleware (CSP, HSTS)  │
                   │  - Sliding-Window RateLimiter (120 req/m) │
                   │  - Pydantic v2 Zero-Trust Schema Validation│
                   └─────────────────────┬─────────────────────┘
                                         │
        ┌────────────────────────────────┼────────────────────────────────┐
        ▼                                ▼                                ▼
 ┌───────────────┐              ┌─────────────────┐             ┌──────────────────┐
 │  AQI Service  │              │  RAG Engine &   │             │ Impact & Routine │
 │ (Open-Meteo,  │              │ Scientific Corp │             │ Optimizers       │
 │  CPCB / EPA)  │              │ (WHO, EPA, CPCB)│             │ (CADR, ARAI/IPCC)│
 └───────┬───────┘              └────────┬────────┘             └────────┬─────────┘
         │                               │                               │
         ▼                               ▼                               ▼
 ┌───────────────┐              ┌─────────────────┐             ┌──────────────────┐
 │ SQLite DB     │              │ Gemini 1.5 LLM  │             │ Embedded Clean   │
 │ (WAL Mode)    │              │ (Safe Fallback) │             │ Air Knowledge    │
 └───────────────┘              └─────────────────┘             └──────────────────┘
```

---

## 3. Technology Stack Justification

| Layer | Selected Tech | Justification |
|---|---|---|
| **Frontend** | React 18 / 19 + TypeScript | Industrial type safety, composable UI architecture, responsive design. |
| **Styling** | Tailwind CSS + Lucide Icons | Utility-first CSS, WCAG 2.1 AA/AAA contrast ratios, high-contrast mode, reduced-motion queries. |
| **Data Viz** | Recharts (SVG) | Responsive 48-hour hourly diurnal curves and multi-modal emission comparison bar charts. |
| **Backend** | Python 3.14 + FastAPI | High-performance asynchronous ASGI framework, native Pydantic v2 validation, automated OpenAPI docs. |
| **Database** | SQLite with WAL Mode | Zero-dependency, file-backed ACID relational database with Write-Ahead Logging and indexed lookups. |
| **GenAI / RAG**| Hybrid Grounded Engine | Retrieval over verified scientific corpus (WHO, EPA, CPCB, Lancet, ASHRAE); Gemini API integration with safe deterministic offline fallback. |
| **External AQI**| Open-Meteo Air Quality | Global, open, non-commercial and commercial friendly, zero API key blocker, live CAMS model telemetry. |

---

## 4. Core Features

### Feature A: Smart AQI Dashboard
- **Dual AQI Indexing:** Computes both US EPA AQI (0-500) and Indian CPCB National AQI (0-500) using piecewise linear interpolation equations.
- **Pollutant Breakdown:** Live PM2.5, PM10, NO2, SO2, O3, and CO with WHO 24-hour guideline reference limits.
- **Meteorology & Boundary Layer Inversion Risk:** Evaluates nocturnal temperature inversion risk based on surface temperature, relative humidity, and wind speed.
- **Diurnal Pollution Trend:** 48-hour hourly forecast area chart identifying peak morning smog traps (06:00-09:30 AM) vs. afternoon solar dilution windows.
- **Data Source Labeling:** Explicitly distinguishes *Live Measured*, *Atmospheric Diffusion Model*, and *Verified Historical Baseline*.

### Feature B: AI Daily Routine Planner
- **Diurnal Schedule Alignment:** Reschedules strenuous outdoor activities (jogging, sports) from morning stagnation windows to favorable afternoon windows or indoor clean rooms.
- **Commute Exposure Reduction:** Suggests departure shifts and low-exposure transit alternatives (Metro over open roadways).
- **Quantified Exposure Index:** Calculates baseline vs. optimized exposure scores (showing 40% to 65% exposure reduction).
- **Ventilation Protocols:** Specifies exact afternoon windows (13:30-14:30) for brief home air exchange.

### Feature C: Indoor Air Quality & CADR Advisor
- **Room CADR Calculator:** Mathematical sizing based on room volume:
  $$\text{CADR (CFM)} = \frac{\text{Room Volume (cu. ft)} \times \text{Target ACH}}{60}$$
  Targets **5.0 Air Changes per Hour (ACH)** for severe winter smog conditions.
- **Combustion Hazard Alerts:** Highlights toxic risks of burning incense sticks (agarbatti), dhoop, mosquito coils (1 coil = ~75-100 cigarettes in fine particulate emission), and paraffin candles.
- **Cooking Smoke Mitigation:** Kitchen exhaust pre-ignition drafting, simmer lids, and fuel transition guidance.
- **DIY Filtration:** Step-by-step guidance for building a **Corsi-Rosenthal Box** (box fan + 4 MERV-13 filters) delivering 250-400 CFM at 20% commercial purifier cost.
- **Peer-Reviewed Myth Busting:** Debunks the widespread misconception that houseplants clean smog, citing Cummings & Waring (2020) in the *Journal of Exposure Science & Environmental Epidemiology* (Nature).

### Feature D: GenAI Conversational Assistant
- Grounded Q&A on outdoor safety, commute risks, pediatric precautions, masks, and indoor air.
- Retrieval-augmented generation with citations (WHO, EPA, CPCB, Lancet, ASHRAE).
- Prompt injection defenses (sanitizing jailbreak patterns and script tags).
- Strict non-medical disclaimers.

### Feature E & F: What-If Impact Simulator
- Compares baseline ICE vehicle travel against Electric Metro, 3-person carpool, EV Car, EV Scooter, CNG bus, and cycling.
- Computes avoided $CO_2$ (kg), $PM_{2.5}$ (g), and $NO_x$ (g) per week and over a 12-week winter smog season.
- Estimates weekly monetary fuel savings in Indian Rupees (₹).
- Complete mathematical methodology and ARAI/IPCC emission factors disclosure.
- Explicit estimation transparency disclaimer.

### Feature G: Family Safety Mode
- Profiles household vulnerability across children, elderly, asthmatics, and outdoor workers without storing sensitive medical PII.
- Generates tailored protective action checklists and dedicated clean-room protocols.

### Feature H: Community Sustainability Hub
- Active neighborhood challenges (e.g., Winter Metro Milestone, Clean Commute Carpool, Zero-Combustion Neighborhood).
- Collective citizen impact odometer tracking total $CO_2$ and $PM_{2.5}$ avoided.
- Interactive action logging form with instant emission calculation.
- Citizen action feed with clear distinction between self-reported actions and atmospheric measurements.

---

## 5. Security & Privacy Architecture

- **Defensive HTTP Security Headers:** Pure ASGI middleware injecting `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `X-XSS-Protection: 1; mode=block`, and strict Content Security Policy.
- **Input Validation:** Strict Pydantic v2 schemas validating coordinate ranges (-90 to 90, -180 to 180), string lengths, and numeric bounds.
- **Sliding-Window Rate Limiting:** In-memory sliding-window middleware restricting requests to 120 per minute per IP.
- **Prompt Injection Defense:** Regex and pattern sanitization stripping adversarial tokens (`ignore all previous instructions`, `<script>`, system prompt extraction).
- **Location Privacy:** Coarse geographic coordinates and city-level geocoding without storing real-time user GPS tracking.
- **No Medical PII:** Family safety profiles store lifestyle flags only; zero individual clinical or diagnostic records are collected.

---

## 6. Accessibility & WCAG Compliance

- **Semantic HTML5:** Built using `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<aside>`, and `<article>`.
- **Keyboard Navigation:** Full tab order with a **Skip to Main Content** link, arrow-key navigation for tablists, and high-contrast visible focus rings (`focus-visible:ring-2 focus-visible:ring-emerald-500`).
- **Non-Color-Alone Risk Communication:** All pollution severity cards and alerts combine color, text labels (e.g. `[VERY UNHEALTHY - SEVERE SMOG]`), numeric AQI values, and distinct icons.
- **High-Contrast Mode:** Dedicated one-click high-contrast toggle for low-vision users.
- **Reduced Motion:** Respects `prefers-reduced-motion` media queries by disabling non-essential transitions and animations.

---

## 7. Verification & Test Results

The application is accompanied by a test suite covering backend logic, REST APIs, mathematical conversions, and accessibility standards:

```bash
============================= test session starts =============================
platform win32 -- Python 3.14.2, pytest-9.2.0, pluggy-1.7.0
rootdir: Challenge 6\backend
configfile: pytest.ini
plugins: anyio-4.16.0, asyncio-1.5.0
collected 33 items

backend\tests\test_accessibility_and_compliance.py::test_skip_link_present PASSED [  3%]
backend\tests\test_accessibility_and_compliance.py::test_semantic_landmarks_present PASSED [  6%]
backend\tests\test_accessibility_and_compliance.py::test_no_risk_communicated_by_color_alone PASSED [  9%]
backend\tests\test_accessibility_and_compliance.py::test_high_contrast_mode_supported PASSED [ 12%]
backend\tests\test_accessibility_and_compliance.py::test_peer_reviewed_plant_myth_debunked PASSED [ 15%]
backend\tests\test_accessibility_and_compliance.py::test_estimation_transparency_disclaimers PASSED [ 18%]
backend\tests\test_api_endpoints.py::test_health_check PASSED            [ 21%]
backend\tests\test_api_endpoints.py::test_security_headers PASSED        [ 24%]
backend\tests\test_api_endpoints.py::test_aqi_current_endpoint PASSED    [ 27%]
backend\tests\test_api_endpoints.py::test_aqi_forecast_endpoint PASSED   [ 30%]
backend\tests\test_api_endpoints.py::test_aqi_locations_endpoint PASSED  [ 33%]
backend\tests\test_planner_optimize_endpoint PASSED                      [ 36%]
backend\tests\test_indoor_assess_endpoint PASSED                         [ 39%]
backend\tests\test_chat_query_endpoint PASSED                            [ 42%]
backend\tests\test_impact_simulate_endpoint PASSED                       [ 45%]
backend\tests\test_family_profile_lifecycle PASSED                       [ 48%]
backend\tests\test_community_endpoints PASSED                            [ 51%]
backend\tests\test_input_validation_rejections PASSED                    [ 54%]
backend\tests\test_aqi_service.py::test_us_aqi_calculation PASSED        [ 57%]
backend\tests\test_aqi_service.py::test_cpcb_aqi_calculation PASSED      [ 60%]
backend\tests\test_aqi_service.py::test_aqi_category_mapping PASSED      [ 63%]
backend\tests\test_aqi_service.py::test_inversion_risk PASSED            [ 66%]
backend\tests\test_aqi_service.py::test_aqi_service_fallback PASSED      [ 69%]
backend\tests\test_impact_calculator.py::test_what_if_simulation_car_to_metro PASSED [ 72%]
backend\tests\test_impact_calculator.py::test_what_if_bicycle_option_for_short_trips PASSED [ 75%]
backend\tests\test_indoor_advisor.py::test_cadr_calculation_adequate PASSED [ 78%]
backend\tests\test_indoor_advisor.py::test_cadr_calculation_inadequate_and_combustion PASSED [ 81%]
backend\tests\test_indoor_advisor.py::test_plant_myth_busting PASSED     [ 84%]
backend\tests\test_rag_engine.py::test_rag_sanitizer PASSED              [ 87%]
backend\tests\test_rag_engine.py::test_rag_jogging_query PASSED          [ 90%]
backend\tests\test_rag_engine.py::test_rag_plants_myth_query PASSED      [ 93%]
backend\tests\test_routine_optimizer.py::test_routine_optimization_morning_inversion_shift PASSED [ 96%]
backend\tests\test_routine_optimizer.py::test_routine_transit_recommendation PASSED [100%]

======================== 33 passed, 1 warning in 5.00s ========================
```

---

## 8. Quick Start Guide

### Prerequisites
- Python 3.10+ (Tested on Python 3.14)
- Node.js 18+ (Tested on Node.js 24)
- npm 9+

### Setup Instructions

1. **Clone and Navigate:**
   ```bash
   cd "Challenge 6"
   ```

2. **Backend Setup:**
   ```bash
   # Virtual environment
   python -m venv backend/.venv
   .\backend\.venv\Scripts\activate

   # Install dependencies
   pip install -r backend/requirements.txt
   ```

3. **Frontend Build:**
   ```bash
   # Install dependencies & build production bundle
   npm install --prefix frontend
   npm run build --prefix frontend
   ```

4. **Launch Unified Application:**
   ```bash
   $env:PYTHONPATH="backend"
   .\backend\.venv\Scripts\python.exe run_app.py
   ```

5. **Open Browser:**
   - **Frontend UI & Application:** [http://127.0.0.1:8000](http://127.0.0.1:8000)
   - **Interactive OpenAPI Documentation:** [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)
   - **Service Health Check:** [http://127.0.0.1:8000/api/v1/health](http://127.0.0.1:8000/api/v1/health)

---

## 9. License

Developed for educational and competition evaluation under Challenge 6: Urban Air Quality Assistant. All scientific citations remain the property of their respective publishing organizations (WHO, EPA, CPCB, Nature Publishing Group, ASHRAE, ARAI).
