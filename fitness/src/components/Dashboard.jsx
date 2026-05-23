import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calcCurrentBodyFat, calcCurrentWeight, progressPercent, formatDate, calcGoalDate, calcFatToLose, calcWeeksToGoal } from '../utils/calculations';
import { getTodayWorkout, getCurrentWeek, programWeeks } from '../data/program';
import { getWorkout } from '../data/workouts';
import { weeklyPlan, getMeal } from '../data/meals';

export default function Dashboard({ onNavigate }) {
  const { profile, statsLog, todayHabits, todayMeals, todayWorkout, streak, updateHabit, logMeal, logStats } = useApp();
  const [showLogWeight, setShowLogWeight] = useState(false);
  const [weightInput, setWeightInput] = useState('');
  const [bfInput, setBfInput] = useState('');
  const { logStats: saveStats } = useApp();

  const currentBF = calcCurrentBodyFat(statsLog, profile?.startBodyFat || 25);
  const currentWeight = calcCurrentWeight(statsLog, profile?.startWeight || 190);
  const targetBF = profile?.targetBodyFat || 16;
  const startBF = profile?.startBodyFat || 25;
  const progress = progressPercent(currentBF, startBF, targetBF);

  const fatToLose = calcFatToLose(currentWeight, currentBF, targetBF);
  const weeks = calcWeeksToGoal(fatToLose);
  const goalDate = calcGoalDate(new Date(), weeks);

  const weekNum = getCurrentWeek(profile?.startDate);
  const weekData = programWeeks[weekNum - 1];
  const todayWorkoutId = getTodayWorkout(profile?.startDate);
  const todayWorkoutData = todayWorkoutId ? getWorkout(todayWorkoutId) : null;

  const dayOfWeek = new Date().getDay();
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todayName = dayNames[dayOfWeek];
  const todayPlan = weeklyPlan[dayOfWeek === 0 ? 6 : dayOfWeek - 1];
  const breakfastMeal = todayPlan ? getMeal(todayPlan.breakfast) : null;
  const dinnerMeal = todayPlan ? getMeal(todayPlan.dinner) : null;

  const habits = [
    { key: 'drankWater', label: 'Drank 8+ glasses of water', emoji: '💧' },
    { key: 'completedWorkout', label: 'Completed workout', emoji: '🏋️' },
    { key: 'trackedMeals', label: 'Tracked all meals', emoji: '🥗' },
    { key: 'noLateSnacking', label: 'No snacking after 8pm', emoji: '🌙' },
  ];

  function handleLogWeight() {
    if (weightInput || bfInput) {
      saveStats(weightInput, bfInput);
      setShowLogWeight(false);
      setWeightInput('');
      setBfInput('');
    }
  }

  const bfDelta = currentBF - startBF;

  return (
    <div className="pb-20 px-4 pt-6 space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
          <h1 className="text-2xl font-bold text-slate-800">
            {profile?.name ? `Hey, ${profile.name} 👋` : 'Good morning 👋'}
          </h1>
        </div>
        <div className="bg-orange-50 border border-orange-200 rounded-2xl px-3 py-2 text-center">
          <div className="text-2xl font-bold text-orange-600">{streak}</div>
          <div className="text-xs text-orange-500">day streak</div>
        </div>
      </div>

      {/* Body fat progress */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex justify-between items-start mb-3">
          <div>
            <p className="text-sm text-slate-500">Body fat progress</p>
            <div className="flex items-end gap-2">
              <span className="text-3xl font-bold text-slate-800">{currentBF.toFixed(1)}%</span>
              <span className={`text-sm font-medium pb-1 ${bfDelta < 0 ? 'text-green-600' : bfDelta > 0 ? 'text-red-500' : 'text-slate-400'}`}>
                {bfDelta < 0 ? `↓ ${Math.abs(bfDelta).toFixed(1)}%` : bfDelta > 0 ? `↑ ${bfDelta.toFixed(1)}%` : '—'}
              </span>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-500">Goal: {targetBF}%</p>
            <p className="text-sm text-blue-600 font-medium">{fatToLose.toFixed(1)} lbs to go</p>
          </div>
        </div>
        <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-1.5 text-xs text-slate-400">
          <span>{startBF}% start</span>
          <span>{progress}% there</span>
          <span>Goal: {targetBF}%</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-slate-400">Est. goal: {goalDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} (~{weeks} weeks)</p>
          <button onClick={() => setShowLogWeight(!showLogWeight)} className="text-xs text-blue-600 font-medium bg-blue-50 px-3 py-1.5 rounded-lg">
            + Log today
          </button>
        </div>
        {showLogWeight && (
          <div className="mt-3 flex gap-2">
            <input
              type="number"
              placeholder="Weight (lbs)"
              value={weightInput}
              onChange={e => setWeightInput(e.target.value)}
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <input
              type="number"
              placeholder="BF%"
              value={bfInput}
              onChange={e => setBfInput(e.target.value)}
              className="w-24 border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
            />
            <button onClick={handleLogWeight} className="bg-blue-600 text-white px-3 py-2 rounded-xl text-sm font-medium">
              Save
            </button>
          </div>
        )}
      </div>

      {/* Week badge */}
      <div className="bg-blue-600 text-white rounded-2xl p-3 flex items-center justify-between">
        <div>
          <p className="text-blue-200 text-xs font-medium uppercase tracking-wide">Week {weekNum} of 16</p>
          <p className="font-semibold">{weekData?.phase} phase</p>
        </div>
        <p className="text-blue-100 text-sm text-right max-w-40">{weekData?.notes?.slice(0, 60)}…</p>
      </div>

      {/* Today's workout */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800">Today's Workout</h2>
          <button onClick={() => onNavigate('workouts')} className="text-xs text-blue-600">See all</button>
        </div>
        {todayWorkoutData ? (
          <div
            className={`rounded-xl p-3 border-2 cursor-pointer transition-all ${
              todayWorkout?.completed ? 'border-green-200 bg-green-50' : 'border-slate-100 bg-slate-50'
            }`}
            onClick={() => onNavigate('workouts')}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-slate-800">{todayWorkoutData.name}</p>
                <p className="text-sm text-slate-500">{todayWorkoutData.duration} min · ~{todayWorkoutData.calories} kcal</p>
              </div>
              <div className="text-2xl">
                {todayWorkout?.completed ? '✅' : todayWorkoutData.type === 'rower' ? '🚣' : '🏋️'}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl p-3 bg-slate-50 border border-slate-100">
            <p className="text-slate-500 text-sm">Rest day — recover well. You earned it.</p>
          </div>
        )}
      </div>

      {/* Today's meals */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-slate-800">Today's Meals</h2>
          <button onClick={() => onNavigate('nutrition')} className="text-xs text-blue-600">Full plan</button>
        </div>
        <div className="space-y-2">
          {[
            { key: 'breakfast', emoji: '🌅', label: 'Breakfast', meal: breakfastMeal },
            { key: 'lunch', emoji: '☀️', label: 'Lunch', meal: todayPlan ? getMeal(todayPlan.lunch) : null },
            { key: 'dinner', emoji: '🌙', label: 'Dinner', meal: dinnerMeal },
            { key: 'snack', emoji: '🍎', label: 'Snack', meal: todayPlan ? getMeal(todayPlan.snack) : null },
          ].map(({ key, emoji, label, meal }) => (
            <div
              key={key}
              className={`flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all ${
                todayMeals[key] ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'
              }`}
              onClick={() => logMeal(key, !todayMeals[key])}
            >
              <span className="text-lg">{emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">{label}</p>
                <p className="text-sm font-medium text-slate-700 truncate">{meal?.name || '—'}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-slate-400">{meal?.calories} kcal</p>
                <p className="text-xs text-slate-400">{meal?.protein}g P</p>
              </div>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                todayMeals[key] ? 'bg-green-500 border-green-500 text-white' : 'border-slate-200'
              }`}>
                {todayMeals[key] && <span className="text-xs">✓</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Daily habits */}
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <h2 className="font-semibold text-slate-800 mb-3">Daily Habits</h2>
        <div className="grid grid-cols-2 gap-2">
          {habits.map(({ key, label, emoji }) => (
            <button
              key={key}
              onClick={() => updateHabit(key, !todayHabits[key])}
              className={`flex items-center gap-2 p-3 rounded-xl border text-left transition-all ${
                todayHabits[key]
                  ? 'bg-green-50 border-green-200'
                  : 'bg-slate-50 border-slate-100'
              }`}
            >
              <span className="text-lg">{emoji}</span>
              <span className={`text-xs font-medium leading-tight ${todayHabits[key] ? 'text-green-700' : 'text-slate-600'}`}>
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Quick calorie summary */}
      {profile && (
        <div className="bg-slate-800 text-white rounded-2xl p-4">
          <p className="text-slate-300 text-sm mb-2">Today's nutrition target</p>
          <div className="grid grid-cols-3 gap-3">
            <div className="text-center">
              <p className="text-xl font-bold">{profile.calorieTarget}</p>
              <p className="text-slate-400 text-xs">Calories</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold">{profile.proteinTarget}g</p>
              <p className="text-slate-400 text-xs">Protein</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold">{Math.round(profile.calorieTarget * 0.35 / 4)}g</p>
              <p className="text-slate-400 text-xs">Carbs</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
