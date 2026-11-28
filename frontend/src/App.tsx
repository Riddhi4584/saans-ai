import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Navigation, TabKey } from './components/layout/Navigation';
import { NotificationBanner } from './components/layout/NotificationBanner';
import { Footer } from './components/layout/Footer';
import { AQIDashboard } from './components/dashboard/AQIDashboard';
import { DailyPlanner } from './components/planner/DailyPlanner';
import { IndoorAdvisor } from './components/indoor/IndoorAdvisor';
import { ChatAssistant } from './components/chat/ChatAssistant';
import { ImpactSimulator } from './components/impact/ImpactSimulator';
import { CommunityHub } from './components/community/CommunityHub';
import { FamilySafety } from './components/family/FamilySafety';
import { AQICurrentResponse, AQIForecastResponse } from './types';
import { api } from './services/api';

export const App: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState({
    name: 'Delhi NCR, India',
    lat: 28.6139,
    lon: 77.2090,
  });

  const [currentAQI, setCurrentAQI] = useState<AQICurrentResponse | null>(null);
  const [forecast, setForecast] = useState<AQIForecastResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabKey>('dashboard');
  const [highContrast, setHighContrast] = useState(false);

  const fetchAQIData = async () => {
    setIsLoading(true);
    try {
      const [aqiData, forecastData] = await Promise.all([
        api.getCurrentAQI(selectedLocation.lat, selectedLocation.lon, selectedLocation.name),
        api.getForecast(selectedLocation.lat, selectedLocation.lon, selectedLocation.name),
      ]);
      setCurrentAQI(aqiData);
      setForecast(forecastData);
    } catch (err) {
      console.error('Error fetching air quality:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAQIData();
  }, [selectedLocation.lat, selectedLocation.lon, selectedLocation.name]);

  return (
    <div className={`min-h-screen flex flex-col bg-slate-950 text-slate-100 ${highContrast ? 'high-contrast' : ''}`}>
      {/* Header */}
      <Header
        currentAQI={currentAQI}
        selectedLocation={selectedLocation}
        onSelectLocation={setSelectedLocation}
        highContrast={highContrast}
        onToggleHighContrast={() => setHighContrast(!highContrast)}
        onRefresh={fetchAQIData}
        isLoading={isLoading}
      />

      {/* Severe Smog Notification Alert */}
      <NotificationBanner currentAQI={currentAQI} />

      {/* Tab Navigation */}
      <Navigation activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Main Content Area */}
      <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'dashboard' && (
          <AQIDashboard
            currentAQI={currentAQI}
            forecast={forecast}
            isLoading={isLoading}
            onNavigateToPlanner={() => setActiveTab('planner')}
            onNavigateToIndoor={() => setActiveTab('indoor')}
          />
        )}

        {activeTab === 'assistant' && (
          <ChatAssistant
            locationName={selectedLocation.name}
            currentAqi={currentAQI?.aqi_us}
            pm25={currentAQI?.pollutants.pm2_5}
          />
        )}

        {activeTab === 'planner' && (
          <DailyPlanner
            locationName={selectedLocation.name}
            currentAqi={currentAQI?.aqi_us || 220}
          />
        )}

        {activeTab === 'indoor' && (
          <IndoorAdvisor
            outdoorAqi={currentAQI?.aqi_us || 240}
          />
        )}

        {activeTab === 'impact' && (
          <ImpactSimulator />
        )}

        {activeTab === 'community' && (
          <CommunityHub />
        )}

        {activeTab === 'family' && (
          <FamilySafety />
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};
