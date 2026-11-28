export type AQICategory = 
  | 'Good'
  | 'Moderate'
  | 'Unhealthy for Sensitive Groups'
  | 'Unhealthy'
  | 'Very Unhealthy'
  | 'Hazardous';

export interface Pollutants {
  pm2_5: float;
  pm10: float;
  no2?: float | null;
  so2?: float | null;
  o3?: float | null;
  co?: float | null;
}

export type float = number;

export interface Weather {
  temperature: number;
  humidity: number;
  wind_speed: number;
  wind_direction?: number | null;
  inversion_risk: string;
}

export interface AQICurrentResponse {
  location_name: string;
  latitude: number;
  longitude: number;
  aqi_us: number;
  aqi_in: number;
  category: AQICategory;
  category_code: 'good' | 'moderate' | 'sensitive' | 'unhealthy' | 'very_unhealthy' | 'hazardous';
  pollutants: Pollutants;
  weather: Weather;
  data_source: string;
  recorded_at: string;
  is_live_measurement: boolean;
  status_label: string;
  health_advisory: string;
  general_recommendations: string[];
}

export interface ForecastHour {
  timestamp: string;
  hour: number;
  aqi_us: number;
  pm2_5: number;
  pm10: number;
  category: AQICategory;
  outdoor_advisory: string;
}

export interface AQIForecastResponse {
  location_name: string;
  latitude: number;
  longitude: number;
  data_source: string;
  generated_at: string;
  forecasts: ForecastHour[];
  best_outdoor_window: string;
  worst_smog_window: string;
  diurnal_inversion_note: string;
}

export interface LocationSearchResult {
  id: string;
  name: string;
  state?: string | null;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface ScheduleBlock {
  time_window: string;
  activity_name: string;
  original_action: string;
  optimized_action: string;
  aqi_forecast_level: number;
  exposure_risk: 'Low' | 'Moderate' | 'High' | 'Severe';
  emission_impact: string;
  scientific_rationale: string;
}

export interface SustainableActionItem {
  title: string;
  impact_co2_kg: number;
  impact_pm25_g: number;
  difficulty: string;
  description: string;
}

export interface RoutineResponse {
  target_date: string;
  location_name: string;
  baseline_exposure_index: number;
  optimized_exposure_index: number;
  exposure_reduction_pct: number;
  estimated_emissions_saved_co2_kg: number;
  protective_gear_needed: string[];
  safe_outdoor_windows: string[];
  unsafe_inversion_windows: string[];
  window_ventilation_windows: string[];
  schedule: ScheduleBlock[];
  daily_sustainable_actions: SustainableActionItem[];
  explanation: string;
}

export interface RoutineRequest {
  target_date: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
  commute_mode: string;
  commute_time_start: string;
  commute_distance_km: number;
  has_return_commute: boolean;
  commute_return_start: string;
  outdoor_activity_type: string;
  outdoor_activity_time: string;
  outdoor_activity_duration_mins: number;
  has_vulnerable_members: boolean;
  workplace_ventilation: string;
}

export interface CADRAnalysis {
  room_volume_m3: number;
  room_volume_cuft: number;
  target_ach: number;
  recommended_cadr_cfm: number;
  current_ach: number;
  is_adequate: boolean;
  adequacy_percentage: number;
}

export interface MythBuster {
  claim: string;
  scientific_verdict: string;
  explanation: string;
  peer_reviewed_source: string;
}

export interface IndoorAssessmentResponse {
  room_name: string;
  overall_indoor_risk: 'Low' | 'Moderate' | 'High' | 'Critical';
  cadr_analysis: CADRAnalysis;
  ventilation_protocol: string[];
  cooking_smoke_controls: string[];
  combustion_hazard_warnings: string[];
  low_cost_diy_measures: string[];
  plant_myth_busters: MythBuster[];
  estimated_indoor_pm25_ugm3: number;
}

export interface IndoorAssessmentRequest {
  room_name: string;
  room_length_ft: number;
  room_width_ft: number;
  ceiling_height_ft: number;
  occupants: number;
  current_purifier_cadr_cfm: number;
  cooking_fuel: string;
  kitchen_location: string;
  has_kitchen_exhaust: boolean;
  exhaust_used_consistently: boolean;
  deep_frying_frequency_per_week: number;
  indoor_combustion_items: string[];
  outdoor_aqi: number;
}

export interface GroundedCitation {
  source_title: string;
  organization: string;
  key_finding: string;
  reference_link?: string | null;
}

export interface ChatQueryResponse {
  reply: string;
  grounded_citations: GroundedCitation[];
  confidence_level: string;
  suggested_followups: string[];
  disclaimer: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  citations?: GroundedCitation[];
}

export interface AlternativeOption {
  mode_key: string;
  mode_name: string;
  co2_kg_per_week: number;
  pm25_g_per_week: number;
  nox_g_per_week: number;
  co2_savings_kg_per_week: number;
  pm25_savings_g_per_week: number;
  co2_season_savings_kg: number;
  pm25_season_savings_g: number;
  cost_inr_per_week: number;
  cost_savings_inr_per_week: number;
  health_benefit_score: string;
  practicality_notes: string;
}

export interface WhatIfResponse {
  baseline_summary: string;
  baseline_co2_kg_per_week: number;
  baseline_pm25_g_per_week: number;
  baseline_nox_g_per_week: number;
  total_km_per_week: number;
  alternatives: AlternativeOption[];
  best_recommendation: string;
  calculation_methodology: string;
  emission_factors_used: Record<string, any>;
  transparency_disclaimer: string;
}

export interface WhatIfRequest {
  baseline_mode: string;
  one_way_distance_km: number;
  round_trips_per_week: number;
  current_passengers: number;
  weeks_in_smog_season: number;
}

export interface FamilyProfile {
  id: string;
  profile_name: string;
  household_members: number;
  has_children: boolean;
  has_elderly: boolean;
  has_respiratory_sensitivity: boolean;
  has_outdoor_worker: boolean;
  home_size_sqft: number;
  has_air_purifier: boolean;
  kitchen_ventilation_type: string;
  custom_risk_tier: string;
  protective_action_checklist: string[];
  indoor_air_guideline: string;
  commute_guidelines: string[];
}

export interface CommunityActionItem {
  id: string;
  action_type: string;
  description: string;
  co2_saved_kg: number;
  pm25_avoided_g: number;
  user_pseudonym: string;
  created_at: string;
}

export interface CommunityChallengeItem {
  id: string;
  title: string;
  description: string;
  category: string;
  target_co2_kg: number;
  current_co2_kg: number;
  participant_count: number;
  badge_name: string;
  is_active: boolean;
  progress_percentage: number;
}

export interface CommunityOverviewResponse {
  total_co2_saved_kg: number;
  total_pm25_avoided_g: number;
  total_participants: number;
  challenges: CommunityChallengeItem[];
  recent_actions: CommunityActionItem[];
  transparency_notice: string;
}
