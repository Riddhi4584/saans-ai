import React, { useState, useEffect, useRef } from 'react';
import { 
  Wind, 
  MapPin, 
  Search, 
  Eye, 
  RefreshCw
} from 'lucide-react';
import { AQICurrentResponse, LocationSearchResult } from '../../types';
import { api } from '../../services/api';

interface HeaderProps {
  currentAQI: AQICurrentResponse | null;
  selectedLocation: { name: string; lat: number; lon: number };
  onSelectLocation: (loc: { name: string; lat: number; lon: number }) => void;
  highContrast: boolean;
  onToggleHighContrast: () => void;
  onRefresh: () => void;
  isLoading: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentAQI,
  selectedLocation,
  onSelectLocation,
  highContrast,
  onToggleHighContrast,
  onRefresh,
  isLoading,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const results = await api.searchLocations(searchQuery);
        setSearchResults(results);
        setShowDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSelect = (loc: LocationSearchResult) => {
    onSelectLocation({
      name: `${loc.name}${loc.state ? `, ${loc.state}` : ''}, ${loc.country}`,
      lat: loc.latitude,
      lon: loc.longitude,
    });
    setSearchQuery('');
    setShowDropdown(false);
  };

  const getAqiBadgeStyle = (code?: string) => {
    switch (code) {
      case 'good':
        return 'bg-emerald-950 text-emerald-300 border-emerald-600';
      case 'moderate':
        return 'bg-amber-950 text-amber-300 border-amber-600';
      case 'sensitive':
        return 'bg-orange-950 text-orange-300 border-orange-600';
      case 'unhealthy':
        return 'bg-rose-950 text-rose-300 border-rose-600';
      case 'very_unhealthy':
        return 'bg-purple-950 text-purple-300 border-purple-600';
      case 'hazardous':
      default:
        return 'bg-red-950 text-red-200 border-red-600';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 transition-colors">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white shadow-lg shadow-emerald-900/40">
            <Wind className="w-6 h-6 animate-pulse" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-black tracking-tight text-white">SAANS</span>
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                AI Intelligence
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">
              Breathe Smarter • Live Healthier • Build Cleaner Communities
            </p>
          </div>
        </div>

        {/* Location Search Bar */}
        <div className="flex-1 max-w-md relative" ref={dropdownRef}>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
            <input
              type="text"
              role="combobox"
              aria-expanded={showDropdown}
              aria-controls="location-results"
              aria-label="Search city or neighborhood"
              placeholder={`Search city (Current: ${selectedLocation.name.split(',')[0]})...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => searchResults.length > 0 && setShowDropdown(true)}
              className="w-full bg-slate-800/80 hover:bg-slate-800 text-sm text-slate-100 placeholder-slate-400 pl-10 pr-10 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
            />
            {isSearching && (
              <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin absolute right-3.5 top-1/2 -translate-y-1/2" aria-label="Searching locations" />
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <ul
              id="location-results"
              role="listbox"
              className="absolute left-0 right-0 mt-2 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl overflow-hidden z-50 max-h-64 overflow-y-auto divide-y divide-slate-800"
            >
              {searchResults.map((loc) => (
                <li
                  key={loc.id}
                  role="option"
                  aria-selected={false}
                  tabIndex={0}
                  onClick={() => handleSelect(loc)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSelect(loc)}
                  className="px-4 py-3 hover:bg-slate-800/90 cursor-pointer flex items-center justify-between text-sm transition-colors focus:bg-slate-800 focus:outline-none"
                >
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                    <span className="font-medium text-slate-200">
                      {loc.name}{loc.state ? `, ${loc.state}` : ''}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-mono bg-slate-800 px-2 py-0.5 rounded">
                    {loc.country}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Current AQI Quick Pill & Controls */}
        <div className="flex items-center gap-3">
          {currentAQI && (
            <div 
              className={`hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl border text-xs font-semibold ${getAqiBadgeStyle(currentAQI.category_code)}`}
              role="status"
              aria-live="polite"
              aria-label={`Current US AQI is ${currentAQI.aqi_us}, status: ${currentAQI.category}`}
            >
              <div className="w-2.5 h-2.5 rounded-full bg-current animate-ping" aria-hidden="true" />
              <div>
                <span className="font-mono text-sm font-black mr-1">{currentAQI.aqi_us}</span>
                <span className="font-bold uppercase tracking-wider">[{currentAQI.category}]</span>
              </div>
            </div>
          )}

          {/* Refresh Button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            aria-label="Refresh live air quality data"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} aria-hidden="true" />
          </button>

          {/* High Contrast Accessibility Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={highContrast}
            onClick={onToggleHighContrast}
            aria-label={`Toggle high contrast mode. Currently ${highContrast ? 'enabled' : 'disabled'}.`}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              highContrast 
                ? 'bg-amber-400 text-black border-amber-300 font-bold' 
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
            }`}
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span className="hidden lg:inline">{highContrast ? 'High Contrast On' : 'High Contrast'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
