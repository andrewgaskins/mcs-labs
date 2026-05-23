import React from 'react';

const tabs = [
  { id: 'dashboard', label: 'Today', icon: '🏠' },
  { id: 'workouts', label: 'Train', icon: '🏋️' },
  { id: 'nutrition', label: 'Eat', icon: '🥗' },
  { id: 'progress', label: 'Progress', icon: '📈' },
  { id: 'goals', label: 'Goals', icon: '🎯' },
];

export default function Navigation({ active, onChange }) {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 max-w-md mx-auto">
      <div className="flex">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={`flex-1 py-2 flex flex-col items-center gap-0.5 transition-colors ${
              active === tab.id
                ? 'text-blue-600'
                : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className="text-xl leading-tight">{tab.icon}</span>
            <span className={`text-xs font-medium ${active === tab.id ? 'text-blue-600' : ''}`}>
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
}
