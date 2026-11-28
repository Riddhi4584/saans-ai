import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Car, 
  Info, 
  RefreshCw,
  AlertTriangle
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid 
} from 'recharts';
import { WhatIfRequest, WhatIfResponse } from '../../types';
import { api } from '../../services/api';

export const ImpactSimulator: React.FC = () => {
  const [formData, setFormData] = useState<WhatIfRequest>({
    baseline_mode: 'solo_petrol_car',
    one_way_distance_km: 15.0,
    round_trips_per_week: 5,
    current_passengers: 1,
    weeks_in_smog_season: 12,
  });

  const [simulation, setSimulation] = useState<WhatIfResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSimulation = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.simulateImpact(formData);
      setSimulation(res);
    } catch (err: any) {
      setError(err.message || 'Simulation calculation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulation();
  }, [formData.baseline_mode, formData.one_way_distance_km, formData.round_trips_per_week, formData.weeks_in_smog_season]);

  // Chart data formatting
  const chartData = simulation?.alternatives.map((alt) => ({
    name: alt.mode_name.replace(' (Active Transit)', '').replace(' (EV)', ''),
    'CO2 Emissions (kg)': alt.co2_kg_per_week,
    'CO2 Saved (kg)': alt.co2_savings_kg_per_week,
    'Weekly Cost (₹)': alt.cost_inr_per_week,
  })) || [];

  return (
    <div className="space-y-8" id="panel-impact" role="tabpanel" aria-labelledby="tab-impact">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">What-If Sustainable Impact Simulator</h1>
            <p className="text-sm text-slate-400">
              Quantify the tailpipe carbon, PM2.5, and financial savings of shifting your commute to rapid transit, carpooling, or electric mobility.
            </p>
          </div>
        </div>
      </div>

      {/* Simulator Interactive Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Car className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          Configure Your Commute Scenario
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Baseline Vehicle */}
          <div>
            <label htmlFor="sim_baseline_mode" className="block text-xs font-semibold text-slate-300 mb-2">
              Baseline Private Vehicle
            </label>
            <select
              id="sim_baseline_mode"
              value={formData.baseline_mode}
              onChange={(e) => setFormData({ ...formData, baseline_mode: e.target.value })}
              className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="solo_petrol_car">Solo Petrol Hatchback / Sedan</option>
              <option value="solo_diesel_car">Solo Diesel Car</option>
              <option value="petrol_suv">Petrol SUV / Large Vehicle</option>
              <option value="two_wheeler_ice">Petrol Two-Wheeler (110-150cc)</option>
            </select>
          </div>

          {/* One-Way Distance Slider */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sim_distance" className="text-xs font-semibold text-slate-300">
                One-Way Distance
              </label>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {formData.one_way_distance_km} km
              </span>
            </div>
            <input
              type="range"
              id="sim_distance"
              min="1"
              max="50"
              step="1"
              value={formData.one_way_distance_km}
              onChange={(e) => setFormData({ ...formData, one_way_distance_km: parseFloat(e.target.value) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Round Trips Per Week */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="sim_trips" className="text-xs font-semibold text-slate-300">
                Round Trips / Week
              </label>
              <span className="text-xs font-mono font-bold text-emerald-400">
                {formData.round_trips_per_week} days
              </span>
            </div>
            <input
              type="range"
              id="sim_trips"
              min="1"
              max="7"
              step="1"
              value={formData.round_trips_per_week}
              onChange={(e) => setFormData({ ...formData, round_trips_per_week: parseInt(e.target.value, 10) })}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          {/* Smog Season Duration */}
          <div>
            <label htmlFor="sim_season" className="block text-xs font-semibold text-slate-300 mb-2">
              Smog Season Horizon
            </label>
            <select
              id="sim_season"
              value={formData.weeks_in_smog_season}
              onChange={(e) => setFormData({ ...formData, weeks_in_smog_season: parseInt(e.target.value, 10) })}
              className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="4">1 Month (4 weeks)</option>
              <option value="12">Winter Smog Season (12 weeks)</option>
              <option value="26">Half Year (26 weeks)</option>
              <option value="52">Full Year (52 weeks)</option>
            </select>
          </div>
        </div>
        {error && (
          <div className="p-4 rounded-xl bg-rose-950 border border-rose-800 text-rose-200 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-emerald-400">
            <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Recalculating multimodal emissions...</span>
          </div>
        )}
      </div>

      {simulation && (
        <>
          {/* Baseline Summary Hero */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">Total Commute</span>
              <span className="text-2xl font-black font-mono text-white block">
                {simulation.total_km_per_week} km
              </span>
              <span className="text-[11px] text-slate-500">per week</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">Baseline CO2</span>
              <span className="text-2xl font-black font-mono text-rose-400 block">
                {simulation.baseline_co2_kg_per_week} kg
              </span>
              <span className="text-[11px] text-slate-500">per week emitted</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">Baseline PM2.5</span>
              <span className="text-2xl font-black font-mono text-rose-400 block">
                {simulation.baseline_pm25_g_per_week} g
              </span>
              <span className="text-[11px] text-slate-500">toxic particulates</span>
            </div>

            <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 block font-medium">Baseline Tailpipe NOx</span>
              <span className="text-2xl font-black font-mono text-rose-400 block">
                {simulation.baseline_nox_g_per_week} g
              </span>
              <span className="text-[11px] text-slate-500">smog precursor</span>
            </div>
          </div>

          {/* Comparative Bar Chart */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Multimodal Emissions & Avoided Carbon Comparison
                </h3>
                <p className="text-xs text-slate-400">
                  Comparing candidate transit alternatives against your current {simulation.baseline_summary.split('(')[0].trim()}.
                </p>
              </div>

              <div className="text-xs font-semibold px-3 py-1 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700">
                {simulation.best_recommendation.split('.')[0]}
              </div>
            </div>

            <div className="h-80 w-full" aria-label="Bar chart comparing CO2 emissions and savings across transit alternatives">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 20, left: -10, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} angle={-15} textAnchor="end" />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: '#334155', 
                      borderRadius: '0.75rem', 
                      color: '#f8fafc',
                      fontSize: '12px'
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                  <Bar dataKey="CO2 Emissions (kg)" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="CO2 Saved (kg)" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Alternatives Detailed Cards Grid */}
          <div className="space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight">
              Detailed Breakdown by Alternative Mode
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {simulation.alternatives.map((alt) => (
                <div 
                  key={alt.mode_key}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-white text-sm">{alt.mode_name}</h4>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                        {alt.health_benefit_score}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{alt.practicality_notes}</p>
                  </div>

                  {/* Savings Matrix */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-800 text-xs">
                    <div className="p-2.5 rounded-xl bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-medium">Weekly CO2 Saved</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        +{alt.co2_savings_kg_per_week} kg
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-medium">Season CO2 Saved</span>
                      <span className="font-mono font-bold text-emerald-400 text-sm">
                        +{alt.co2_season_savings_kg} kg
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-medium">PM2.5 Avoided</span>
                      <span className="font-mono font-bold text-teal-300 text-sm">
                        +{alt.pm25_season_savings_g} g
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-800/60">
                      <span className="text-[10px] text-slate-400 block font-medium">Weekly Fuel Savings</span>
                      <span className="font-mono font-bold text-amber-300 text-sm">
                        ₹{alt.cost_savings_inr_per_week}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Methodology & Emission Factors Disclosure */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Info className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Calculation Methodology & Emission Factors Transparency
            </h4>

            <p className="text-xs text-slate-300 leading-relaxed">
              {simulation.calculation_methodology}
            </p>

            <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-400 leading-relaxed space-y-2">
              <strong className="text-slate-300 block">Scientific Transparency Notice:</strong>
              {simulation.transparency_disclaimer}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
