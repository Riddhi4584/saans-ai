import {
  AQICurrentResponse,
  AQIForecastResponse,
  LocationSearchResult,
  RoutineRequest,
  RoutineResponse,
  IndoorAssessmentRequest,
  IndoorAssessmentResponse,
  ChatQueryResponse,
  WhatIfRequest,
  WhatIfResponse,
  FamilyProfile,
  CommunityOverviewResponse,
  CommunityActionItem
} from '../types';

const API_BASE = '/api/v1';

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let errorDetail = 'API request failed';
    try {
      const data = await res.json();
      errorDetail = data.detail || errorDetail;
    } catch {
      errorDetail = `HTTP ${res.status}: ${res.statusText}`;
    }
    throw new Error(errorDetail);
  }
  return res.json();
}

export const api = {
  // AQI & Weather
  getCurrentAQI: async (lat = 28.6139, lon = 77.2090, locationName = 'Delhi NCR, India'): Promise<AQICurrentResponse> => {
    const res = await fetch(`${API_BASE}/aqi/current?latitude=${lat}&longitude=${lon}&location_name=${encodeURIComponent(locationName)}`);
    return handleResponse<AQICurrentResponse>(res);
  },

  getForecast: async (lat = 28.6139, lon = 77.2090, locationName = 'Delhi NCR, India'): Promise<AQIForecastResponse> => {
    const res = await fetch(`${API_BASE}/aqi/forecast?latitude=${lat}&longitude=${lon}&location_name=${encodeURIComponent(locationName)}`);
    return handleResponse<AQIForecastResponse>(res);
  },

  searchLocations: async (query: string): Promise<LocationSearchResult[]> => {
    const res = await fetch(`${API_BASE}/aqi/locations?query=${encodeURIComponent(query)}`);
    return handleResponse<LocationSearchResult[]>(res);
  },

  // Daily Planner
  optimizeRoutine: async (request: RoutineRequest): Promise<RoutineResponse> => {
    const res = await fetch(`${API_BASE}/planner/optimize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    return handleResponse<RoutineResponse>(res);
  },

  // Indoor Air Quality
  assessIndoor: async (request: IndoorAssessmentRequest): Promise<IndoorAssessmentResponse> => {
    const res = await fetch(`${API_BASE}/indoor/assess`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    return handleResponse<IndoorAssessmentResponse>(res);
  },

  // Chat Assistant
  queryChat: async (message: string, locationName: string, currentAqi?: number, pm25?: number): Promise<ChatQueryResponse> => {
    const res = await fetch(`${API_BASE}/chat/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message,
        location_name: locationName,
        current_aqi: currentAqi,
        pm2_5: pm25
      })
    });
    return handleResponse<ChatQueryResponse>(res);
  },

  // What-If Impact Simulator
  simulateImpact: async (request: WhatIfRequest): Promise<WhatIfResponse> => {
    const res = await fetch(`${API_BASE}/impact/simulate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    });
    return handleResponse<WhatIfResponse>(res);
  },

  // Family Safety Profile
  getFamilyProfile: async (): Promise<FamilyProfile> => {
    const res = await fetch(`${API_BASE}/family/profile`);
    return handleResponse<FamilyProfile>(res);
  },

  updateFamilyProfile: async (profile: Partial<FamilyProfile>): Promise<FamilyProfile> => {
    const res = await fetch(`${API_BASE}/family/profile`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile)
    });
    return handleResponse<FamilyProfile>(res);
  },

  // Community
  getCommunityOverview: async (): Promise<CommunityOverviewResponse> => {
    const res = await fetch(`${API_BASE}/community/overview`);
    return handleResponse<CommunityOverviewResponse>(res);
  },

  logCommunityAction: async (actionType: string, description: string, userPseudonym: string, challengeId?: string): Promise<CommunityActionItem> => {
    const res = await fetch(`${API_BASE}/community/actions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challenge_id: challengeId,
        action_type: actionType,
        description,
        user_pseudonym: userPseudonym
      })
    });
    return handleResponse<CommunityActionItem>(res);
  }
};
