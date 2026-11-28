import React, { useRef } from 'react';
import { 
  LayoutDashboard, 
  Bot, 
  CalendarClock, 
  Home, 
  Sparkles, 
  Users, 
  ShieldCheck 
} from 'lucide-react';

export type TabKey = 
  | 'dashboard' 
  | 'assistant' 
  | 'planner' 
  | 'indoor' 
  | 'impact' 
  | 'community' 
  | 'family';

interface NavItem {
  key: TabKey;
  label: string;
  badge?: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { key: 'dashboard', label: 'AQI Dashboard', icon: LayoutDashboard },
  { key: 'assistant', label: 'AI Assistant', icon: Bot, badge: 'RAG' },
  { key: 'planner', label: 'Daily Planner', icon: CalendarClock },
  { key: 'indoor', label: 'Indoor Air', icon: Home },
  { key: 'impact', label: 'What-If Impact', icon: Sparkles },
  { key: 'community', label: 'Community', icon: Users },
  { key: 'family', label: 'Family Safety', icon: ShieldCheck },
];

interface NavigationProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onSelectTab }) => {
  const tabListRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % NAV_ITEMS.length;
      onSelectTab(NAV_ITEMS[nextIndex].key);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (index - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
      onSelectTab(NAV_ITEMS[prevIndex].key);
    }
  };

  return (
    <nav 
      aria-label="Main Application Navigation"
      className="bg-slate-900 border-b border-slate-800 sticky top-20 z-40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div 
          ref={tabListRef}
          role="tablist" 
          aria-orientation="horizontal"
          className="flex items-center space-x-1 sm:space-x-2 overflow-x-auto py-2.5 no-scrollbar"
        >
          {NAV_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            const isActive = activeTab === item.key;
            return (
              <button
                key={item.key}
                id={`tab-${item.key}`}
                role="tab"
                aria-selected={isActive}
                aria-controls={`panel-${item.key}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => onSelectTab(item.key)}
                onKeyDown={(e) => handleKeyDown(e, idx)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-950 font-bold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} aria-hidden="true" />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-emerald-800 text-emerald-200' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
};
