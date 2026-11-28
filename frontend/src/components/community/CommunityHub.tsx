import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Award, 
  Sparkles, 
  PlusCircle, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { CommunityOverviewResponse } from '../../types';
import { api } from '../../services/api';

export const CommunityHub: React.FC = () => {
  const [overview, setOverview] = useState<CommunityOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showLogModal, setShowLogModal] = useState(false);
  const [actionType, setActionType] = useState('metro_commute');
  const [description, setDescription] = useState('');
  const [userPseudonym, setUserPseudonym] = useState('');
  const [selectedChallengeId, setSelectedChallengeId] = useState('');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchOverview = async () => {
    try {
      const data = await api.getCommunityOverview();
      setOverview(data);
    } catch (err) {
      console.error('Failed to load community overview:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleLogAction = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !userPseudonym.trim()) return;

    setIsSubmitting(true);
    try {
      await api.logCommunityAction(
        actionType,
        description.trim(),
        userPseudonym.trim(),
        selectedChallengeId || undefined
      );
      setSuccessMsg('Eco-action logged successfully! Collective impact updated.');
      setDescription('');
      setShowLogModal(false);
      fetchOverview();
      setTimeout(() => setSuccessMsg(null), 5000);
    } catch (err: any) {
      alert(`Failed to log action: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && !overview) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 font-medium">Loading community impact data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="panel-community" role="tabpanel" aria-labelledby="tab-community">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
              <Users className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Community Sustainability Action Hub</h1>
              <p className="text-sm text-slate-400">
                Join neighborhood clean-air challenges, log verified daily eco-actions, and track our collective emissions reduction.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLogModal(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-950 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 shrink-0"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>Log Clean Air Action</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950 border border-emerald-700 text-emerald-200 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" aria-hidden="true" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Collective Impact Counter Odometer */}
      {overview && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Collective CO2 Saved</span>
            <div className="text-4xl font-black font-mono text-emerald-400">
              {overview.total_co2_saved_kg.toLocaleString()} kg
            </div>
            <span className="text-xs text-slate-500">Citizen-reported avoided emissions</span>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">PM2.5 Avoided</span>
            <div className="text-4xl font-black font-mono text-teal-400">
              {overview.total_pm25_avoided_g.toLocaleString()} g
            </div>
            <span className="text-xs text-slate-500">Toxic sub-micron particulates</span>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-2 text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Citizen Actions Logged</span>
            <div className="text-4xl font-black font-mono text-white">
              {overview.total_participants}
            </div>
            <span className="text-xs text-slate-500">Verified community actions</span>
          </div>
        </div>
      )}

      {/* Active Community Challenges */}
      <section aria-labelledby="challenges-heading" className="space-y-4">
        <h2 id="challenges-heading" className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
          <Award className="w-5 h-5 text-emerald-400" aria-hidden="true" />
          Active Clean Air Neighborhood Challenges
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {overview?.challenges.map((chal) => (
            <div 
              key={chal.id}
              className="p-6 rounded-3xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-6 hover:border-slate-700 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-950 text-emerald-300 border border-emerald-800">
                    {chal.badge_name}
                  </span>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    {chal.participant_count} participants
                  </span>
                </div>

                <h3 className="text-base font-bold text-white tracking-tight">{chal.title}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">{chal.description}</p>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-400">Goal: {chal.target_co2_kg} kg CO2</span>
                  <span className="text-emerald-400 font-bold">{chal.progress_percentage}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                    style={{ width: `${chal.progress_percentage}%` }}
                    role="progressbar"
                    aria-valuenow={chal.progress_percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${chal.title} progress`}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Citizen Action Feed */}
      <section aria-labelledby="feed-heading" className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
        <h2 id="feed-heading" className="text-base font-bold text-white tracking-tight flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          Recent Citizen Clean Air Actions Feed
        </h2>

        <div className="space-y-3">
          {overview?.recent_actions.map((act) => (
            <div 
              key={act.id}
              className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-slate-700 text-emerald-400 flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{act.user_pseudonym}</span>
                    <span className="text-slate-500 font-mono text-[10px]">{act.created_at.split('T')[0]}</span>
                  </div>
                  <p className="text-slate-300 mt-0.5">{act.description}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 sm:self-center font-mono font-bold text-emerald-400 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
                <span>-{act.co2_saved_kg} kg CO2</span>
                <span className="text-slate-600">•</span>
                <span className="text-teal-400">-{act.pm25_avoided_g}g PM2.5</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Transparency Disclaimer Notice */}
      <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-slate-500 text-xs flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Measurement Transparency Notice:</strong> All community metrics represent aggregate estimated reductions from verified citizen-reported sustainable actions using standard lifecycle emission factors. They are clearly distinct from ambient atmospheric sensor readings.
        </p>
      </div>

      {/* Modal: Log Action */}
      {showLogModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-log-heading"
        >
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl">
            <h3 id="modal-log-heading" className="text-lg font-bold text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              Log Your Eco-Friendly Action
            </h3>

            <form onSubmit={handleLogAction} className="space-y-4">
              <div>
                <label htmlFor="log_pseudonym" className="block text-xs font-semibold text-slate-300 mb-1">
                  Your Display Pseudonym / Initials (Privacy-first)
                </label>
                <input
                  type="text"
                  id="log_pseudonym"
                  required
                  placeholder="e.g., Aarav S., South Ext Resident"
                  value={userPseudonym}
                  onChange={(e) => setUserPseudonym(e.target.value)}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="log_action_type" className="block text-xs font-semibold text-slate-300 mb-1">
                  Action Category
                </label>
                <select
                  id="log_action_type"
                  value={actionType}
                  onChange={(e) => setActionType(e.target.value)}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="metro_commute">Switched Commute to Electric Metro Rail</option>
                  <option value="carpool_shared">Organized Carpool (3+ Passengers)</option>
                  <option value="ev_switch">Used Electric Vehicle / Scooter</option>
                  <option value="zero_waste_compost">Prevented Open Waste Burning / Composted</option>
                  <option value="indoor_purifier_tuneup">Maintained HEPA Filter / Eliminated Agarbatti</option>
                  <option value="n95_distribution">Provided N95 Respirators to Street Workers</option>
                </select>
              </div>

              <div>
                <label htmlFor="log_challenge" className="block text-xs font-semibold text-slate-300 mb-1">
                  Contribute to Challenge (Optional)
                </label>
                <select
                  id="log_challenge"
                  value={selectedChallengeId}
                  onChange={(e) => setSelectedChallengeId(e.target.value)}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">General Community Ledger</option>
                  {overview?.challenges.map((ch) => (
                    <option key={ch.id} value={ch.id}>{ch.title}</option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="log_description" className="block text-xs font-semibold text-slate-300 mb-1">
                  Brief Description & Route / Impact
                </label>
                <textarea
                  id="log_description"
                  required
                  rows={3}
                  placeholder="e.g., Traveled 22km round-trip via Yellow Line Metro instead of private car."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowLogModal(false)}
                  className="px-4 py-2.5 rounded-xl text-slate-400 hover:text-white text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmitting ? <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" /> : <CheckCircle2 className="w-4 h-4" aria-hidden="true" />}
                  <span>Submit Action</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
