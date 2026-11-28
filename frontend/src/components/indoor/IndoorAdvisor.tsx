import React, { useState } from 'react';
import { 
  Home, 
  Wind, 
  Flame, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Wrench, 
  RefreshCw, 
  Box, 
  Sliders 
} from 'lucide-react';
import { IndoorAssessmentRequest, IndoorAssessmentResponse } from '../../types';
import { api } from '../../services/api';

interface IndoorAdvisorProps {
  outdoorAqi: number;
}

export const IndoorAdvisor: React.FC<IndoorAdvisorProps> = ({ outdoorAqi }) => {
  const [formData, setFormData] = useState<IndoorAssessmentRequest>({
    room_name: 'Master Bedroom',
    room_length_ft: 16.0,
    room_width_ft: 14.0,
    ceiling_height_ft: 10.0,
    occupants: 2,
    current_purifier_cadr_cfm: 150.0,
    cooking_fuel: 'lpg',
    kitchen_location: 'adjacent_open',
    has_kitchen_exhaust: true,
    exhaust_used_consistently: true,
    deep_frying_frequency_per_week: 3,
    indoor_combustion_items: ['incense_agarbatti'],
    outdoor_aqi: outdoorAqi || 240,
  });

  const [assessment, setAssessment] = useState<IndoorAssessmentResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCombustionToggle = (item: string) => {
    if (formData.indoor_combustion_items.includes(item)) {
      setFormData({
        ...formData,
        indoor_combustion_items: formData.indoor_combustion_items.filter((i) => i !== item),
      });
    } else {
      setFormData({
        ...formData,
        indoor_combustion_items: [...formData.indoor_combustion_items, item],
      });
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.assessIndoor({
        ...formData,
        outdoor_aqi: outdoorAqi || formData.outdoor_aqi,
      });
      setAssessment(res);
    } catch (err: any) {
      setError(err.message || 'Failed to assess indoor air quality.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8" id="panel-indoor" role="tabpanel" aria-labelledby="tab-indoor">
      {/* Title Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-teal-500/20 text-teal-400">
            <Home className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Indoor Air Quality & CADR Advisor</h1>
            <p className="text-sm text-slate-400">
              Calculate HEPA Clean Air Delivery Rate (CADR) for your room size, eliminate combustion risks, and master low-cost smog filtration.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Input Form Column (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Room Dimensions & Habits
          </h2>

          <form onSubmit={handleEvaluate} className="space-y-4">
            {/* Room Name */}
            <div>
              <label htmlFor="room_name" className="block text-xs font-semibold text-slate-300 mb-1">
                Room Name / Type
              </label>
              <input
                type="text"
                id="room_name"
                value={formData.room_name}
                onChange={(e) => setFormData({ ...formData, room_name: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Room Dimensions */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label htmlFor="room_length_ft" className="block text-xs font-semibold text-slate-300 mb-1">
                  Length (ft)
                </label>
                <input
                  type="number"
                  id="room_length_ft"
                  min="5"
                  max="80"
                  step="0.5"
                  value={formData.room_length_ft}
                  onChange={(e) => setFormData({ ...formData, room_length_ft: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 text-sm text-white px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="room_width_ft" className="block text-xs font-semibold text-slate-300 mb-1">
                  Width (ft)
                </label>
                <input
                  type="number"
                  id="room_width_ft"
                  min="5"
                  max="80"
                  step="0.5"
                  value={formData.room_width_ft}
                  onChange={(e) => setFormData({ ...formData, room_width_ft: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 text-sm text-white px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="ceiling_height_ft" className="block text-xs font-semibold text-slate-300 mb-1">
                  Height (ft)
                </label>
                <input
                  type="number"
                  id="ceiling_height_ft"
                  min="7"
                  max="25"
                  step="0.5"
                  value={formData.ceiling_height_ft}
                  onChange={(e) => setFormData({ ...formData, ceiling_height_ft: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 text-sm text-white px-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Current Air Purifier CADR */}
            <div>
              <label htmlFor="current_purifier_cadr_cfm" className="block text-xs font-semibold text-slate-300 mb-1">
                Current Purifier Clean Air Delivery Rate (CADR in CFM)
              </label>
              <input
                type="number"
                id="current_purifier_cadr_cfm"
                min="0"
                max="1000"
                step="10"
                value={formData.current_purifier_cadr_cfm}
                onChange={(e) => setFormData({ ...formData, current_purifier_cadr_cfm: parseFloat(e.target.value) || 0 })}
                placeholder="Enter 0 if you don't have one"
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <span className="text-[11px] text-slate-500 mt-1 block">
                Found on your purifier's specification label (e.g., 150 CFM, 250 m³/h = 147 CFM).
              </span>
            </div>

            {/* Cooking Fuel */}
            <div>
              <label htmlFor="cooking_fuel" className="block text-xs font-semibold text-slate-300 mb-1">
                Kitchen Cooking Fuel
              </label>
              <select
                id="cooking_fuel"
                value={formData.cooking_fuel}
                onChange={(e) => setFormData({ ...formData, cooking_fuel: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="lpg">LPG / Piped Natural Gas (PNG)</option>
                <option value="induction">Electric Induction / Clean Electric</option>
                <option value="biomass">Biomass / Firewood / Cow Dung</option>
                <option value="kerosene">Kerosene Stove</option>
              </select>
            </div>

            {/* Exhaust Fan Presence */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800 border border-slate-700">
              <span className="text-xs text-slate-300 font-medium">Has Kitchen Exhaust / Chimney</span>
              <input
                type="checkbox"
                checked={formData.has_kitchen_exhaust}
                onChange={(e) => setFormData({ ...formData, has_kitchen_exhaust: e.target.checked })}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
              />
            </div>

            {/* Indoor Combustion Sources */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Active Indoor Combustion Sources (Select all present)
              </label>
              <div className="space-y-2">
                {[
                  { key: 'incense_agarbatti', label: 'Incense sticks (Agarbatti / Dhoop)' },
                  { key: 'mosquito_coils', label: 'Mosquito repellent coils' },
                  { key: 'candles', label: 'Scented / Paraffin candles' },
                  { key: 'smoking', label: 'Indoor tobacco / bidi smoke' },
                ].map((item) => (
                  <label key={item.key} className="flex items-center gap-2.5 cursor-pointer text-xs text-slate-300">
                    <input
                      type="checkbox"
                      checked={formData.indoor_combustion_items.includes(item.key)}
                      onChange={() => handleCombustionToggle(item.key)}
                      className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Computing CADR & Hazard Score...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Evaluate Indoor Safety</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="p-4 rounded-xl bg-rose-950/80 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Assessment Results Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {assessment ? (
            <>
              {/* CADR Physics Hero Card */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-black uppercase tracking-widest text-emerald-400 block mb-1">
                      HEPA CADR Physics Analysis
                    </span>
                    <h3 className="text-xl font-bold text-white tracking-tight">
                      {assessment.room_name} ({assessment.cadr_analysis.room_volume_cuft} cu. ft / {assessment.cadr_analysis.room_volume_m3} m³)
                    </h3>
                  </div>

                  <div className={`px-4 py-2 rounded-2xl border text-xs font-bold uppercase tracking-wider ${
                    assessment.cadr_analysis.is_adequate 
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-700' 
                      : 'bg-rose-950 text-rose-300 border-rose-700'
                  }`}>
                    [{assessment.cadr_analysis.is_adequate ? 'ADEQUATE HEPA CAPACITY' : 'INSUFFICIENT CADR'}]
                  </div>
                </div>

                {/* ACH Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                  <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                    <span className="text-[11px] text-slate-400 block mb-1">Required CADR</span>
                    <span className="text-xl font-black font-mono text-emerald-400 block">
                      {assessment.cadr_analysis.recommended_cadr_cfm}
                    </span>
                    <span className="text-[10px] text-slate-500">CFM (at 5.0 ACH)</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                    <span className="text-[11px] text-slate-400 block mb-1">Current CADR</span>
                    <span className="text-xl font-black font-mono text-white block">
                      {formData.current_purifier_cadr_cfm}
                    </span>
                    <span className="text-[10px] text-slate-500">CFM entered</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                    <span className="text-[11px] text-slate-400 block mb-1">Delivered ACH</span>
                    <span className={`text-xl font-black font-mono block ${
                      assessment.cadr_analysis.is_adequate ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {assessment.cadr_analysis.current_ach}
                    </span>
                    <span className="text-[10px] text-slate-500">Air Changes / Hour</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60">
                    <span className="text-[11px] text-slate-400 block mb-1">Est. Indoor PM2.5</span>
                    <span className="text-xl font-black font-mono text-white block">
                      {assessment.estimated_indoor_pm25_ugm3}
                    </span>
                    <span className="text-[10px] text-slate-500">µg/m³ modeled</span>
                  </div>
                </div>

                <div className="text-xs text-slate-400 bg-slate-950 p-4 rounded-2xl border border-slate-800 leading-relaxed">
                  <strong>ASHRAE 62.2 / EPA Sizing Standard:</strong> During severe ambient smog, residential bedrooms require a minimum of <strong>4.8 to 5.0 Air Changes per Hour (ACH)</strong> to overcome envelope particulate infiltration through doors and window perimeters.
                </div>
              </div>

              {/* Combustion Hazards Warning */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-rose-400" aria-hidden="true" />
                  Indoor Combustion & Toxic Hazard Alerts
                </h4>

                <div className="space-y-2.5">
                  {assessment.combustion_hazard_warnings.map((w, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-rose-950/40 border border-rose-900/50 text-xs text-rose-200 leading-relaxed flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cooking Smoke Protocol */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Wind className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Kitchen Ventilation & Cooking Particle Controls
                </h4>

                <ul className="space-y-2 text-xs text-slate-300">
                  {assessment.cooking_smoke_controls.map((ctrl, i) => (
                    <li key={i} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-800/50">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{ctrl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Peer-Reviewed Myth Busting Card (Plants & Masks) */}
              <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-amber-800/50 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2 text-amber-400">
                  <HelpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <h4 className="text-sm font-bold uppercase tracking-wider">
                    Peer-Reviewed Scientific Myth Busting
                  </h4>
                </div>

                <div className="space-y-4">
                  {assessment.plant_myth_busters.map((myth, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-200">Myth: "{myth.claim}"</span>
                        <span className="text-[10px] font-black uppercase tracking-wider text-rose-400 px-2 py-0.5 rounded bg-rose-950 border border-rose-800">
                          {myth.scientific_verdict}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">{myth.explanation}</p>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        Source: {myth.peer_reviewed_source}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Low-Cost DIY Filtration Measures */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Wrench className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Low-Cost DIY Smog Reduction Strategies
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {assessment.low_cost_diy_measures.map((measure, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-700/50 text-xs text-slate-300 leading-relaxed">
                      {measure}
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-24 text-center space-y-4 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800 p-8">
              <Box className="w-12 h-12 text-slate-600 mx-auto" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-300">Ready to evaluate your indoor sanctuary</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Enter your room dimensions and air purifier specifications to check whether your indoor CADR is adequate against severe outdoor smog.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
