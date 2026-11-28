import React from 'react';
import { Wind, Shield } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-slate-400 text-xs py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Col 1 */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2 text-slate-100 font-bold text-base">
              <Wind className="w-5 h-5 text-emerald-400" aria-hidden="true" />
              <span>SAANS AI</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Urban Air Quality Intelligence Assistant. Translating atmospheric science into personalized daily decisions.
            </p>
          </div>

          {/* Col 2 */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Scientific Data Sources</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>Open-Meteo Air Quality & CAMS Model</li>
              <li>WHO Global Air Quality Guidelines (2021)</li>
              <li>US EPA Air Quality Index Standards</li>
              <li>CPCB National Air Quality Index (India)</li>
              <li>ASHRAE 62.2 Residential Ventilation</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div className="space-y-2">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Core Principles</h4>
            <ul className="space-y-1.5 text-slate-400">
              <li>Zero Fabricated Live Measurements</li>
              <li>Peer-Reviewed Myth Busting</li>
              <li>Non-Medical Exposure Mitigation</li>
              <li>Transparent Emission Factors (ARAI / IPCC)</li>
              <li>WCAG 2.1 AA/AAA Accessible by Design</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">Disclaimer</h4>
            <p className="text-slate-500 leading-relaxed text-[11px]">
              SAANS AI provides environmental intelligence and exposure reduction protocols. 
              It does not diagnose medical conditions or replace certified medical practitioners. 
              Consult healthcare providers for individual respiratory treatment.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px]">
          <p>© 2026 SAANS AI Project. Built for Challenge 6: Urban Air Quality Assistant.</p>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-emerald-400">
              <Shield className="w-3.5 h-3.5" aria-hidden="true" /> Privacy-First • No Medical PII Stored
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
