import React from 'react';
import { 
  Wind, 
  Thermometer, 
  Droplets, 
  Activity, 
  ShieldAlert, 
  Info, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  ReferenceLine 
} from 'recharts';
import { AQICurrentResponse, AQIForecastResponse } from '../../types';

interface AQIDashboardProps {
  currentAQI: AQICurrentResponse | null;
  forecast: AQIForecastResponse | null;
  isLoading: boolean;
  onNavigateToPlanner: () => void;
  onNavigateToIndoor: () => void;
}

export const AQIDashboard: React.FC<AQIDashboardProps> = ({
  currentAQI,
  forecast,
  isLoading,
  onNavigateToPlanner,
  onNavigateToIndoor,
}) => {
  if (isLoading && !currentAQI) {
    return (
      <div className="py-24 text-center space-y-4" role="status" aria-live="polite">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 font-medium">Fetching verified atmospheric intelligence...</p>
      </div>
    );
  }

  if (!currentAQI) {
    return (
      <div className="py-20 text-center space-y-4 bg-slate-900/50 rounded-2xl border border-slate-800 p-8">
        <AlertTriangle className="w-12 h-12 text-amber-400 mx-auto" aria-hidden="true" />
        <h3 className="text-lg font-bold text-slate-200">Unable to load air quality data</h3>
        <p className="text-sm text-slate-400 max-w-md mx-auto">
          Please check your connection or choose another location from the search bar above.
        </p>
      </div>
    );
  }

  const getAqiColor = (code: string) => {
    switch (code) {
      case 'good': return '#059669';
      case 'moderate': return '#d97706';
      case 'sensitive': return '#ea580c';
      case 'unhealthy': return '#dc2626';
      case 'very_unhealthy': return '#7c3aed';
      case 'hazardous': default: return '#881337';
    }
  };

  const getAqiCardClasses = (code: string) => {
    switch (code) {
      case 'good':
        return 'from-emerald-950/80 to-slate-900 border-emerald-600/60 text-emerald-300';
      case 'moderate':
        return 'from-amber-950/80 to-slate-900 border-amber-600/60 text-amber-300';
      case 'sensitive':
        return 'from-orange-950/80 to-slate-900 border-orange-600/60 text-orange-300';
      case 'unhealthy':
        return 'from-rose-950/80 to-slate-900 border-rose-600/60 text-rose-300';
      case 'very_unhealthy':
        return 'from-purple-950/80 to-slate-900 border-purple-600/60 text-purple-300';
      case 'hazardous':
      default:
        return 'from-red-950/90 to-slate-900 border-red-600/80 text-red-200';
    }
  };

  // Format forecast data for Recharts
  const chartData = (forecast?.forecasts || []).slice(0, 36).map((item) => ({
    time: `${item.hour.toString().padStart(2, '0')}:00`,
    aqi: item.aqi_us,
    pm25: item.pm2_5,
    advisory: item.outdoor_advisory,
  }));

  return (
    <div className="space-y-8" id="panel-dashboard" role="tabpanel" aria-labelledby="tab-dashboard">
      {/* Top Banner: Verification & Location */}
      <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-800 text-emerald-400">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
              {currentAQI.location_name}
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              Coordinates: {currentAQI.latitude.toFixed(4)}°N, {currentAQI.longitude.toFixed(4)}°E
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Data Source & Status Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-800 text-slate-300 text-xs border border-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
            <span className="font-medium">{currentAQI.status_label}</span>
          </div>

          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Updated: {new Date(currentAQI.recorded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      {/* Hero AQI Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main AQI Gauge Card */}
        <div className={`lg:col-span-2 rounded-3xl p-6 sm:p-8 bg-gradient-to-br border shadow-2xl relative overflow-hidden ${getAqiCardClasses(currentAQI.category_code)}`}>
          <div className="relative z-10 flex flex-col justify-between h-full space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full bg-black/40 border border-current/30 inline-block mb-3">
                  Live Air Quality Index
                </span>
                <div className="flex items-baseline gap-4">
                  <span className="text-6xl sm:text-7xl font-black font-mono tracking-tighter text-white">
                    {currentAQI.aqi_us}
                  </span>
                  <div>
                    <span className="text-xl sm:text-2xl font-bold block text-white uppercase tracking-tight">
                      [{currentAQI.category}]
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      Indian CPCB Index: <strong className="text-white font-mono">{currentAQI.aqi_in} AQI</strong>
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-black/30 border border-white/10 shrink-0 hidden sm:block">
                <ShieldAlert className="w-10 h-10 text-current" aria-hidden="true" />
              </div>
            </div>

            {/* Health Advisory */}
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 backdrop-blur-sm space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-current" aria-hidden="true" />
                Immediate Exposure Advisory
              </h4>
              <p className="text-sm font-medium text-slate-100 leading-relaxed">
                {currentAQI.health_advisory}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onNavigateToPlanner}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-slate-950 font-bold text-xs hover:bg-slate-100 transition-colors shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Optimize Today's Routine</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onNavigateToIndoor}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black/40 text-white font-semibold text-xs border border-white/20 hover:bg-black/60 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <span>Indoor Air Protocol</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Meteorology & Inversion Risk Card */}
        <div className="rounded-3xl p-6 sm:p-8 bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              Atmospheric & Inversion Physics
            </h3>
            <p className="text-sm text-slate-300 leading-relaxed font-medium">
              Boundary layer thermal inversion status for surface emissions.
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700/80">
              <span className="text-xs text-slate-400 block mb-1 font-medium">Smog Trapping Risk</span>
              <span className={`text-sm font-bold block ${
                currentAQI.weather.inversion_risk.includes('High') ? 'text-rose-400' : 'text-emerald-400'
              }`}>
                {currentAQI.weather.inversion_risk}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <Thermometer className="w-4 h-4 text-amber-400 mx-auto mb-1" aria-hidden="true" />
                <span className="text-[11px] text-slate-400 block">Temperature</span>
                <span className="font-mono font-bold text-white text-sm">{currentAQI.weather.temperature.toFixed(1)}°C</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <Droplets className="w-4 h-4 text-blue-400 mx-auto mb-1" aria-hidden="true" />
                <span className="text-[11px] text-slate-400 block">Humidity</span>
                <span className="font-mono font-bold text-white text-sm">{currentAQI.weather.humidity.toFixed(0)}%</span>
              </div>

              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60">
                <Wind className="w-4 h-4 text-teal-400 mx-auto mb-1" aria-hidden="true" />
                <span className="text-[11px] text-slate-400 block">Wind Speed</span>
                <span className="font-mono font-bold text-white text-sm">{currentAQI.weather.wind_speed.toFixed(1)} km/h</span>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 bg-slate-950 p-3 rounded-xl border border-slate-800">
            <strong>Diurnal Rule:</strong> Low surface winds (&lt;6 km/h) combined with high winter relative humidity trap vehicular exhaust below 100 meters.
          </div>
        </div>
      </div>

      {/* Pollutant Breakdown Grid */}
      <section aria-labelledby="pollutants-heading" className="space-y-4">
        <h2 id="pollutants-heading" className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          Detailed Particulate & Gaseous Pollutants
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* PM2.5 */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1 relative overflow-hidden">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">PM2.5 (Fine Particles)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.pm2_5.toFixed(1)}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <div className="text-[10px] text-rose-400 font-semibold">
              WHO 24h: 15 µg/m³
            </div>
          </div>

          {/* PM10 */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">PM10 (Inhalable)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.pm10.toFixed(1)}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold">
              WHO 24h: 45 µg/m³
            </div>
          </div>

          {/* NO2 */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">NO2 (Traffic Plume)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.no2 ? currentAQI.pollutants.no2.toFixed(1) : 'N/A'}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold">
              WHO 24h: 25 µg/m³
            </div>
          </div>

          {/* SO2 */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">SO2 (Industrial)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.so2 ? currentAQI.pollutants.so2.toFixed(1) : 'N/A'}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold">
              WHO 24h: 40 µg/m³
            </div>
          </div>

          {/* O3 */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">O3 (Ground Ozone)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.o3 ? currentAQI.pollutants.o3.toFixed(1) : 'N/A'}</span>
              <span className="text-[10px] text-slate-400">µg/m³</span>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold">
              WHO 8h: 100 µg/m³
            </div>
          </div>

          {/* CO */}
          <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">CO (Combustion)</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black font-mono text-white">{currentAQI.pollutants.co ? (currentAQI.pollutants.co / 1000).toFixed(2) : 'N/A'}</span>
              <span className="text-[10px] text-slate-400">mg/m³</span>
            </div>
            <div className="text-[10px] text-slate-400 font-semibold">
              WHO 24h: 4 mg/m³
            </div>
          </div>
        </div>
      </section>

      {/* 48-Hour Hourly Trend Chart */}
      {chartData.length > 0 && (
        <section aria-labelledby="chart-heading" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 id="chart-heading" className="text-lg font-bold text-white tracking-tight">
                Hourly Pollution Trend & Diurnal Dispersion Curve
              </h2>
              <p className="text-xs text-slate-400">
                Notice the predictable morning inversion surge (06:00-09:30 AM) vs. afternoon solar dilution.
              </p>
            </div>

            {forecast && (
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-700">
                  Best window: {forecast.best_outdoor_window}
                </span>
              </div>
            )}
          </div>

          <div className="h-72 w-full" aria-label="Line chart showing 36-hour air quality forecast trend">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={getAqiColor(currentAQI.category_code)} stopOpacity={0.4} />
                    <stop offset="95%" stopColor={getAqiColor(currentAQI.category_code)} stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} domain={[0, 'auto']} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#0f172a', 
                    borderColor: '#334155', 
                    borderRadius: '0.75rem', 
                    color: '#f8fafc',
                    fontSize: '12px'
                  }}
                  formatter={(val: number) => [`${val} AQI`, 'US AQI']}
                  labelFormatter={(lbl) => `Time: ${lbl}`}
                />
                <ReferenceLine y={100} stroke="#d97706" strokeDasharray="3 3" label={{ value: 'Moderate Limit (100)', fill: '#d97706', fontSize: 10 }} />
                <ReferenceLine y={200} stroke="#dc2626" strokeDasharray="3 3" label={{ value: 'Very Unhealthy (200)', fill: '#dc2626', fontSize: 10 }} />
                <Area 
                  type="monotone" 
                  dataKey="aqi" 
                  stroke={getAqiColor(currentAQI.category_code)} 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#aqiGradient)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* General Protective Recommendations */}
      <section aria-labelledby="recs-heading" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 id="recs-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          Recommended Actions for Current Air Quality
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {currentAQI.general_recommendations.map((rec, i) => (
            <div key={i} className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-sm text-slate-200 flex items-start gap-3">
              <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                {i + 1}
              </span>
              <p className="leading-relaxed">{rec}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
