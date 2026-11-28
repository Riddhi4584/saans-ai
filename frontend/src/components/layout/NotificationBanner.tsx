import React, { useState } from 'react';
import { ShieldAlert, X, ThermometerSnowflake } from 'lucide-react';
import { AQICurrentResponse } from '../../types';

interface NotificationBannerProps {
  currentAQI: AQICurrentResponse | null;
}

export const NotificationBanner: React.FC<NotificationBannerProps> = ({ currentAQI }) => {
  const [dismissed, setDismissed] = useState(false);

  if (!currentAQI || dismissed) return null;

  const isSevereSmog = currentAQI.aqi_us >= 151;
  const isHighInversion = currentAQI.weather.inversion_risk.toLowerCase().includes('high');

  if (!isSevereSmog && !isHighInversion) return null;

  return (
    <aside 
      aria-label="Severe Air Quality Alert" 
      className={`border-b transition-colors ${
        currentAQI.aqi_us >= 201 
          ? 'bg-rose-950/90 border-rose-700/80 text-rose-100'
          : 'bg-amber-950/90 border-amber-700/80 text-amber-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-1.5 rounded-lg bg-black/30 shrink-0">
            {isHighInversion ? (
              <ThermometerSnowflake className="w-5 h-5 text-amber-300 animate-pulse" aria-hidden="true" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-rose-300 animate-pulse" aria-hidden="true" />
            )}
          </div>
          <div className="text-sm">
            <span className="font-bold uppercase tracking-wider mr-2">
              [{currentAQI.category.toUpperCase()} ALERT]
            </span>
            <span className="font-medium">
              {currentAQI.health_advisory} {currentAQI.weather.inversion_risk.includes('High') && 'Cold surface inversion is trapping particulate plumes.'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss alert"
          className="p-1 rounded-lg hover:bg-black/20 text-current/80 hover:text-current focus:outline-none focus-visible:ring-2 focus-visible:ring-current"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
};
