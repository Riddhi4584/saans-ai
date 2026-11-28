import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Home, 
  Wind, 
  CheckCircle2, 
  Save, 
  RefreshCw
} from 'lucide-react';
import { FamilyProfile } from '../../types';
import { api } from '../../services/api';

export const FamilySafety: React.FC = () => {
  const [profile, setProfile] = useState<FamilyProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const fetchProfile = async () => {
    try {
      const data = await api.getFamilyProfile();
      setProfile(data);
    } catch (err) {
      console.error('Failed to load family profile:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setIsSaving(true);
    try {
      const updated = await api.updateFamilyProfile(profile);
      setProfile(updated);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      alert(`Failed to save profile: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !profile) {
    return (
      <div className="py-24 text-center space-y-4">
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 font-medium">Loading family safety parameters...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8" id="panel-family" role="tabpanel" aria-labelledby="tab-family">
      {/* Title */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-3">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/20 text-emerald-400">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white tracking-tight">Family Safety & Clean Room Protocol</h1>
            <p className="text-sm text-slate-400">
              Personalize protective household protocols tailored to children, seniors, and sensitive individuals. No medical PII stored.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Column (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Home className="w-4 h-4 text-emerald-400" aria-hidden="true" />
            Household Profile Settings
          </h2>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label htmlFor="fam_name" className="block text-xs font-semibold text-slate-300 mb-1">
                Household Profile Label
              </label>
              <input
                type="text"
                id="fam_name"
                value={profile.profile_name}
                onChange={(e) => setProfile({ ...profile, profile_name: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="fam_members" className="block text-xs font-semibold text-slate-300 mb-1">
                  Family Members
                </label>
                <input
                  type="number"
                  id="fam_members"
                  min="1"
                  max="15"
                  value={profile.household_members}
                  onChange={(e) => setProfile({ ...profile, household_members: parseInt(e.target.value, 10) || 1 })}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="fam_size" className="block text-xs font-semibold text-slate-300 mb-1">
                  Home Size (sq. ft)
                </label>
                <input
                  type="number"
                  id="fam_size"
                  min="200"
                  max="10000"
                  step="50"
                  value={profile.home_size_sqft}
                  onChange={(e) => setProfile({ ...profile, home_size_sqft: parseFloat(e.target.value) || 500 })}
                  className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Sensitivities Checkboxes */}
            <div className="space-y-3 pt-2">
              <span className="block text-xs font-semibold text-slate-300">
                Vulnerability Indicators
              </span>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.has_children}
                  onChange={(e) => setProfile({ ...profile, has_children: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-200 font-medium">Young Children (Under 12 years)</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.has_elderly}
                  onChange={(e) => setProfile({ ...profile, has_elderly: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-200 font-medium">Elderly Family Members (65+ years)</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.has_respiratory_sensitivity}
                  onChange={(e) => setProfile({ ...profile, has_respiratory_sensitivity: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-200 font-medium">Asthma, Bronchitis or Respiratory Sensitivity</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.has_outdoor_worker}
                  onChange={(e) => setProfile({ ...profile, has_outdoor_worker: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-200 font-medium">Daily Outdoor Commuter / Site Worker</span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/80 border border-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={profile.has_air_purifier}
                  onChange={(e) => setProfile({ ...profile, has_air_purifier: e.target.checked })}
                  className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-emerald-500 focus:ring-emerald-500"
                />
                <span className="text-xs text-slate-200 font-medium">Has Mechanical True HEPA Air Purifier</span>
              </label>
            </div>

            {/* Kitchen Ventilation */}
            <div>
              <label htmlFor="fam_kitchen" className="block text-xs font-semibold text-slate-300 mb-1">
                Kitchen Exhaust Setup
              </label>
              <select
                id="fam_kitchen"
                value={profile.kitchen_ventilation_type}
                onChange={(e) => setProfile({ ...profile, kitchen_ventilation_type: e.target.value })}
                className="w-full bg-slate-800 text-sm text-white px-3.5 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                <option value="exhaust_fan">Wall / Window Exhaust Fan</option>
                <option value="electric_chimney">Electric Ducted Kitchen Chimney</option>
                <option value="natural_window">Natural Window Only</option>
                <option value="none">No Kitchen Ventilation</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm shadow-lg shadow-emerald-950 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Updating Protocol...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>Save Profile & Recalculate Checklist</span>
                </>
              )}
            </button>

            {savedSuccess && (
              <div className="p-3 rounded-xl bg-emerald-950 border border-emerald-700 text-emerald-300 text-xs font-semibold text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                <span>Household Safety Protocol Updated!</span>
              </div>
            )}
          </form>
        </div>

        {/* Personalized Protocol Output (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Custom Risk Tier Card */}
          <div className="p-6 sm:p-8 rounded-3xl bg-slate-900 border border-slate-800 space-y-3">
            <span className="text-xs font-black uppercase tracking-widest text-slate-400 block">
              Calculated Household Vulnerability Tier
            </span>
            <div className="text-2xl font-bold text-emerald-400">
              {profile.custom_risk_tier}
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              {profile.indoor_air_guideline}
            </p>
          </div>

          {/* Actionable Protective Checklist */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              Tailored Family Protective Checklist
            </h3>

            <div className="space-y-3">
              {profile.protective_action_checklist.map((item, idx) => (
                <div 
                  key={idx}
                  className="p-4 rounded-2xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-200 leading-relaxed flex items-start gap-3"
                >
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Commute Guidelines Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4">
            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              <Wind className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              Household Commute Safety Recommendations
            </h3>

            <ul className="space-y-2 text-xs text-slate-300">
              {profile.commute_guidelines.map((guide, i) => (
                <li key={i} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-slate-800/50">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{guide}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
