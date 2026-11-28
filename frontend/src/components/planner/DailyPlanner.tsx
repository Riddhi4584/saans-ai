import React, { useState } from 'react';
import { 
  CalendarClock, 
  ShieldCheck, 
  Sparkles, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  RefreshCw, 
  Sliders 
} from 'lucide-react';
import { RoutineRequest, RoutineResponse } from '../../types';
import { api } from '../../services/api';

interface DailyPlannerProps {
  locationName: string;
  currentAqi: number;
}

export const DailyPlanner: React.FC<DailyPlannerProps> = ({ locationName, currentAqi }) => {
  const [formData, setFormData] = useState<RoutineRequest>({
    target_date: new Date().toISOString().split('T')[0],
    location_name: locationName,
    commute_mode: 'car',
    commute_time_start: '08:30',
    commute_distance_km: 15.0,
    has_return_commute: true,
    commute_return_start: '17:30',
    outdoor_activity_type: 'morning_jog',
    outdoor_activity_time: '07:00',
    outdoor_activity_duration_mins: 45,
    has_vulnerable_members: true,
    workplace_ventilation: 'ac_filtered',
  });

  const [routine, setRoutine] = useState<RoutineResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.optimizeRoutine({
        ...formData,
        location_name: locationName,
      });
      setRoutine(res);
    } catch (err: any) {
      setError(err.message || 'Failed to generate optimized routine.');
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low':
        return 'bg-emerald-950 text-emerald-300 border-emerald-700';
      case 'moderate':
        return 'bg-amber-950 text-amber-300 border-amber-700';
      case 'high':
        return 'bg-rose-950 text-rose-300 border-rose-700';
      case 'severe':
      default:
        return 'bg-purple-950 text-purple-300 border-purple-700';
    }
  };

  return (
    <div className="space-y-8" id="panel-planner" role="tabpanel" aria-labelledby="tab-planner">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <CalendarClock className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">AI Daily Routine Planner</h1>
            <p className="text-sm text-slate-400">
              Align your schedule with atmospheric dispersion physics (Current AQI: {currentAqi}) to reduce respiratory exposure while cutting urban transit emissions.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Column (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Your Daily Routine Preferences
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Target Date */}
            <div>
              <label htmlFor="target_date" className="block text-xs font-semibold text-slate-300 mb-1">
                Target Date
              </label>
              <input
                type="date"
                id="target_date"
                value={formData.target_date}
                onChange={(e) => setFormData({ ...formData, target_date: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {/* Commute Mode */}
            <div>
              <label htmlFor="commute_mode" className="block text-xs font-semibold text-slate-300 mb-1">
                Current Commute Mode
              </label>
              <select
                id="commute_mode"
                value={formData.commute_mode}
                onChange={(e) => setFormData({ ...formData, commute_mode: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="car">Private Petrol / Diesel Car</option>
                <option value="two_wheeler">Two-Wheeler / Scooter (ICE)</option>
                <option value="bus">City Bus</option>
                <option value="metro">Electric Metro Rail</option>
                <option value="walk">Walking</option>
                <option value="cycle">Cycling</option>
                <option value="work_from_home">Work From Home / Remote</option>
              </select>
            </div>

            {/* Commute Time & Distance */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="commute_time_start" className="block text-xs font-semibold text-slate-300 mb-1">
                  Morning Departure
                </label>
                <input
                  type="time"
                  id="commute_time_start"
                  value={formData.commute_time_start}
                  onChange={(e) => setFormData({ ...formData, commute_time_start: e.target.value })}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="commute_distance_km" className="block text-xs font-semibold text-slate-300 mb-1">
                  Distance (One-Way km)
                </label>
                <input
                  type="number"
                  id="commute_distance_km"
                  min="0.5"
                  max="150"
                  step="0.5"
                  value={formData.commute_distance_km}
                  onChange={(e) => setFormData({ ...formData, commute_distance_km: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Outdoor Activity */}
            <div>
              <label htmlFor="outdoor_activity_type" className="block text-xs font-semibold text-slate-300 mb-1">
                Planned Outdoor Activity
              </label>
              <select
                id="outdoor_activity_type"
                value={formData.outdoor_activity_type}
                onChange={(e) => setFormData({ ...formData, outdoor_activity_type: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="morning_jog">Morning Jog / Running</option>
                <option value="evening_walk">Evening Brisk Walk</option>
                <option value="sports">Outdoor Sports / Football / Cricket</option>
                <option value="market">Market / Grocery Run</option>
                <option value="none">None / Staying Indoors</option>
              </select>
            </div>

            {formData.outdoor_activity_type !== 'none' && (
              <div>
                <label htmlFor="outdoor_activity_time" className="block text-xs font-semibold text-slate-300 mb-1">
                  Activity Start Time
                </label>
                <input
                  type="time"
                  id="outdoor_activity_time"
                  value={formData.outdoor_activity_time}
                  onChange={(e) => setFormData({ ...formData, outdoor_activity_time: e.target.value })}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            )}

            {/* Vulnerable Family Members Toggle */}
            <div className="pt-2">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.has_vulnerable_members}
                  onChange={(e) => setFormData({ ...formData, has_vulnerable_members: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-emerald-500 focus:ring-emerald-500 focus:ring-offset-slate-900"
                />
                <span className="text-xs font-medium text-slate-300">
                  Household includes children, seniors, or asthma sensitivities
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Optimizing with Atmospheric Data...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Generate Low-Emission Routine</span>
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

        {/* Results Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {routine ? (
            <>
              {/* Score Reduction Hero Banner */}
              <div className="bg-gradient-to-r from-emerald-950 to-slate-900 border border-emerald-800/60 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
                <div>
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-400 block mb-1">
                    Exposure Reduction Impact
                  </span>
                  <div className="flex items-baseline gap-3">
                    <span className="text-5xl font-black font-mono text-white">
                      -{routine.exposure_reduction_pct}%
                    </span>
                    <span className="text-sm font-semibold text-emerald-200">
                      Inhaled Particulate Burden
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-2 max-w-sm">
                    Baseline Exposure Index: <strong className="text-rose-400">{routine.baseline_exposure_index}</strong> → Optimized: <strong className="text-emerald-400">{routine.optimized_exposure_index}</strong>
                  </p>
                </div>

                {routine.estimated_emissions_saved_co2_kg > 0 && (
                  <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-center shrink-0">
                    <span className="text-2xl font-black font-mono text-emerald-400 block">
                      {routine.estimated_emissions_saved_co2_kg} kg
                    </span>
                    <span className="text-[11px] font-semibold text-slate-300">
                      Estimated Avoided CO2
                    </span>
                  </div>
                )}
              </div>

              {/* Safe & Unsafe Windows Card */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" aria-hidden="true" />
                    Optimal Low-Stagnation Windows
                  </span>
                  {routine.safe_outdoor_windows.map((w, i) => (
                    <p key={i} className="text-xs text-slate-300 font-medium">{w}</p>
                  ))}
                </div>

                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" aria-hidden="true" />
                    Hazardous Inversion Peaks (Avoid)
                  </span>
                  {routine.unsafe_inversion_windows.map((w, i) => (
                    <p key={i} className="text-xs text-slate-300 font-medium">{w}</p>
                  ))}
                </div>
              </div>

              {/* Protective Gear Checklist */}
              {routine.protective_gear_needed.length > 0 && (
                <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-3">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" aria-hidden="true" />
                  <div className="text-xs text-slate-300">
                    <strong className="text-white">Recommended Protective Gear Today: </strong>
                    {routine.protective_gear_needed.join(' • ')}
                  </div>
                </div>
              )}

              {/* Hourly Optimized Timeline */}
              <div className="space-y-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Optimized Hourly Schedule & Scientific Rationales
                </h3>

                <div className="space-y-3">
                  {routine.schedule.map((block, idx) => (
                    <div 
                      key={idx}
                      className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-3"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-200">
                            {block.time_window}
                          </span>
                          <h4 className="text-sm font-bold text-white">{block.activity_name}</h4>
                        </div>

                        <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getRiskBadge(block.exposure_risk)}`}>
                          [{block.exposure_risk} Risk]
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                        <div className="p-2.5 rounded-xl bg-slate-950 text-slate-400">
                          <span className="text-[10px] font-bold uppercase block text-slate-500 mb-0.5">Original Plan:</span>
                          <span className="text-slate-300">{block.original_action}</span>
                        </div>

                        <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-900/50 text-emerald-300">
                          <span className="text-[10px] font-bold uppercase block text-emerald-400 mb-0.5">Optimized Action:</span>
                          <span className="font-medium text-emerald-200">{block.optimized_action}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-400 leading-relaxed italic bg-slate-950/40 p-2.5 rounded-xl">
                        <strong>Scientific Why:</strong> {block.scientific_rationale}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Daily Sustainable Actions */}
              <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  Recommended Sustainable Actions for Today
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {routine.daily_sustainable_actions.map((act, i) => (
                    <div key={i} className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-2">
                      <div className="flex items-center justify-between">
                        <h5 className="font-bold text-white text-xs">{act.title}</h5>
                        <span className="text-[10px] text-emerald-400 font-mono font-bold">-{act.impact_co2_kg} kg CO2</span>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed">{act.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="py-24 text-center space-y-4 bg-slate-900/40 rounded-3xl border border-dashed border-slate-800 p-8">
              <CalendarClock className="w-12 h-12 text-slate-600 mx-auto" aria-hidden="true" />
              <h3 className="text-base font-bold text-slate-300">Ready to optimize your day</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Fill in your commute and outdoor exercise preferences on the left to produce a personalized, science-grounded schedule.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
