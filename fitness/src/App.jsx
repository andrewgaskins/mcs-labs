import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import WorkoutPlanner from './components/WorkoutPlanner';
import NutritionPlanner from './components/NutritionPlanner';
import BodyStats from './components/BodyStats';
import Goals from './components/Goals';

function AppInner() {
  const { profile } = useApp();
  const [tab, setTab] = useState('dashboard');

  if (!profile) {
    return <Onboarding />;
  }

  return (
    <div className="min-h-screen bg-slate-50 max-w-md mx-auto relative">
      <div className="overflow-y-auto h-screen">
        {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
        {tab === 'workouts' && <WorkoutPlanner />}
        {tab === 'nutrition' && <NutritionPlanner />}
        {tab === 'progress' && <BodyStats />}
        {tab === 'goals' && <Goals />}
      </div>
      <Navigation active={tab} onChange={setTab} />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppInner />
    </AppProvider>
  );
}
