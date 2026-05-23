import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calcCurrentBodyFat, calcCurrentWeight, calcFatToLose, calcWeeksToGoal, calcGoalDate, formatDate, todayStr } from '../utils/calculations';
import { getCurrentWeek } from '../data/program';

const DEFAULT_GOALS = [
  { id: 'bf_goal', title: 'Reach 16% body fat', type: 'body_fat', unit: '%', emoji: '🎯', description: 'Your primary goal' },
  { id: 'workout_streak', title: '30-day workout streak', type: 'streak', unit: 'days', emoji: '🔥', description: 'Show up every day' },
  { id: 'complete_program', title: 'Complete Week 8', type: 'program', unit: 'weeks', emoji: '📅', description: 'Halfway through the program' },
];

export default function Goals() {
  const { profile, statsLog, workoutLog, habitLog, goals, addGoal, updateGoal, removeGoal, safeFoods, addSafeFood, removeSafeFood, streak } = useApp();
  const [activeTab, setActiveTab] = useState('goals');
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [showAddFood, setShowAddFood] = useState(false);
  const [newFood, setNewFood] = useState({ name: '', category: 'protein', notes: '' });
  const [newGoal, setNewGoal] = useState({ title: '', targetValue: '', unit: '', emoji: '🎯' });

  const weekNum = getCurrentWeek(profile?.startDate);
  const currentBF = calcCurrentBodyFat(statsLog, profile?.startBodyFat || 25);
  const currentWeight = calcCurrentWeight(statsLog, profile?.startWeight || 190);
  const targetBF = profile?.targetBodyFat || 16;
  const startBF = profile?.startBodyFat || 25;
  const fatToLose = calcFatToLose(currentWeight, currentBF, targetBF);
  const weeks = calcWeeksToGoal(fatToLose);
  const goalDate = calcGoalDate(new Date(), weeks);

  const totalWorkouts = workoutLog.filter(w => w.completed).length;
  const weeklyWorkouts = workoutLog.filter(w => {
    const d = new Date(w.date);
    const now = new Date();
    const diff = (now - d) / (1000 * 60 * 60 * 24);
    return w.completed && diff <= 7;
  }).length;

  const achievements = [
    { id: 'first_workout', title: 'First Workout', emoji: '🏆', desc: 'Completed your first workout', unlocked: totalWorkouts >= 1 },
    { id: 'week1', title: 'Week 1 Done', emoji: '⭐', desc: 'Completed week 1 of the program', unlocked: weekNum > 1 },
    { id: 'streak_7', title: '7-Day Streak', emoji: '🔥', desc: '7 days in a row', unlocked: streak >= 7 },
    { id: 'streak_14', title: '14-Day Warrior', emoji: '💪', desc: '14 days in a row', unlocked: streak >= 14 },
    { id: 'workouts_10', title: '10 Workouts', emoji: '🎯', desc: 'Completed 10 workouts total', unlocked: totalWorkouts >= 10 },
    { id: 'bf_1pct', title: 'First % Down', emoji: '📉', desc: 'Lost 1% body fat', unlocked: currentBF <= startBF - 1 },
    { id: 'bf_3pct', title: '3% Down', emoji: '🌟', desc: 'Lost 3% body fat', unlocked: currentBF <= startBF - 3 },
    { id: 'halfway', title: 'Halfway There', emoji: '🎉', desc: 'Lost half the target body fat', unlocked: currentBF <= startBF - (startBF - targetBF) / 2 },
  ];

  const categories = [
    { id: 'protein', label: 'Protein', emoji: '🥩' },
    { id: 'carb', label: 'Carbs', emoji: '🍞' },
    { id: 'veggie', label: 'Veggies', emoji: '🥦' },
    { id: 'fruit', label: 'Fruit', emoji: '🍎' },
    { id: 'dairy', label: 'Dairy', emoji: '🧀' },
    { id: 'snack', label: 'Snack', emoji: '🍪' },
  ];

  function handleAddFood() {
    if (!newFood.name.trim()) return;
    addSafeFood(newFood);
    setNewFood({ name: '', category: 'protein', notes: '' });
    setShowAddFood(false);
  }

  function handleAddGoal() {
    if (!newGoal.title || !newGoal.targetValue) return;
    addGoal({ ...newGoal, currentValue: 0 });
    setNewGoal({ title: '', targetValue: '', unit: '', emoji: '🎯' });
    setShowAddGoal(false);
  }

  return (
    <div className="pb-20 px-4 pt-6 space-y-4">
      <h1 className="text-2xl font-bold text-slate-800">Goals & Accountability</h1>

      {/* Tab bar */}
      <div className="flex gap-2 bg-slate-100 p-1 rounded-xl">
        {[
          { id: 'goals', label: 'Goals' },
          { id: 'achievements', label: 'Achievements' },
          { id: 'safefoods', label: 'Safe Foods' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* GOALS TAB */}
      {activeTab === 'goals' && (
        <div className="space-y-4">
          {/* Auto-generated primary goal */}
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 text-white rounded-2xl p-4 shadow-lg">
            <p className="text-blue-200 text-xs font-semibold uppercase tracking-wide mb-1">Primary Goal</p>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xl font-bold">Reach {targetBF}% body fat</p>
                <p className="text-blue-200 text-sm mt-0.5">{currentBF.toFixed(1)}% now · {fatToLose.toFixed(1)} lbs of fat to lose</p>
              </div>
              <div className="text-4xl">🎯</div>
            </div>
            <div className="mt-3">
              <div className="h-2 bg-blue-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${Math.min(100, Math.max(0, ((startBF - currentBF) / (startBF - targetBF)) * 100))}%` }}
                />
              </div>
              <p className="text-blue-200 text-xs mt-1">
                Est. {goalDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })} · {weeks} weeks
              </p>
            </div>
          </div>

          {/* Stats summary */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Total Workouts', val: totalWorkouts, emoji: '🏋️' },
              { label: 'Week Workouts', val: weeklyWorkouts, emoji: '📅' },
              { label: 'Day Streak', val: streak, emoji: '🔥' },
            ].map(({ label, val, emoji }) => (
              <div key={label} className="bg-white rounded-2xl border border-slate-100 p-3 text-center shadow-sm">
                <div className="text-2xl mb-1">{emoji}</div>
                <p className="text-2xl font-bold text-slate-800">{val}</p>
                <p className="text-xs text-slate-400 leading-tight">{label}</p>
              </div>
            ))}
          </div>

          {/* Weekly check-in */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
            <p className="font-semibold text-slate-700 mb-3">Weekly reflection</p>
            <div className="space-y-2">
              {[
                { q: 'Did you hit 3+ workouts this week?', val: weeklyWorkouts >= 3 },
                { q: 'Did you hit your protein target most days?', val: null },
                { q: 'Did you sleep 7+ hours most nights?', val: null },
                { q: 'Did family meals go smoothly?', val: null },
              ].map(({ q, val }, i) => (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                    val === true ? 'bg-green-100 text-green-600' : val === false ? 'bg-red-100 text-red-400' : 'bg-slate-100 text-slate-400'
                  }`}>
                    {val === true ? '✓' : val === false ? '✗' : '?'}
                  </div>
                  <span className="text-slate-600">{q}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Custom goals */}
          {goals.length > 0 && (
            <div className="space-y-2">
              <p className="font-semibold text-slate-700">Custom goals</p>
              {goals.map(goal => (
                <div key={goal.id} className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{goal.emoji}</span>
                      <div>
                        <p className="font-medium text-slate-800">{goal.title}</p>
                        <p className="text-xs text-slate-400">{goal.currentValue} / {goal.targetValue} {goal.unit}</p>
                      </div>
                    </div>
                    <button onClick={() => removeGoal(goal.id)} className="text-slate-300 hover:text-red-400 text-lg">×</button>
                  </div>
                  <div className="mt-2 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full transition-all"
                      style={{ width: `${Math.min(100, (goal.currentValue / goal.targetValue) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <button
            onClick={() => setShowAddGoal(!showAddGoal)}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-200 text-slate-400 text-sm font-medium hover:border-blue-300 hover:text-blue-400 transition-colors"
          >
            + Add custom goal
          </button>

          {showAddGoal && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm space-y-3">
              <div className="grid grid-cols-5 gap-2">
                {['🎯', '🏃', '💪', '🥗', '💤'].map(e => (
                  <button key={e} onClick={() => setNewGoal(g => ({ ...g, emoji: e }))}
                    className={`text-2xl py-2 rounded-xl ${newGoal.emoji === e ? 'bg-blue-50 ring-2 ring-blue-300' : 'bg-slate-50'}`}>
                    {e}
                  </button>
                ))}
              </div>
              <input placeholder="Goal title" value={newGoal.title}
                onChange={e => setNewGoal(g => ({ ...g, title: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
              <div className="grid grid-cols-2 gap-2">
                <input type="number" placeholder="Target value" value={newGoal.targetValue}
                  onChange={e => setNewGoal(g => ({ ...g, targetValue: e.target.value }))}
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
                <input placeholder="Unit (lbs, days...)" value={newGoal.unit}
                  onChange={e => setNewGoal(g => ({ ...g, unit: e.target.value }))}
                  className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300" />
              </div>
              <button onClick={handleAddGoal} className="w-full bg-blue-600 text-white py-3 rounded-xl font-medium text-sm">Add Goal</button>
            </div>
          )}
        </div>
      )}

      {/* ACHIEVEMENTS TAB */}
      {activeTab === 'achievements' && (
        <div className="space-y-3">
          <p className="text-slate-500 text-sm">{achievements.filter(a => a.unlocked).length} of {achievements.length} unlocked</p>
          <div className="grid grid-cols-2 gap-3">
            {achievements.map(a => (
              <div key={a.id} className={`rounded-2xl border p-4 text-center transition-all ${
                a.unlocked ? 'bg-white border-yellow-200 shadow-sm' : 'bg-slate-50 border-slate-100'
              }`}>
                <div className={`text-3xl mb-2 ${a.unlocked ? '' : 'grayscale opacity-40'}`}>{a.emoji}</div>
                <p className={`font-semibold text-sm ${a.unlocked ? 'text-slate-800' : 'text-slate-400'}`}>{a.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{a.desc}</p>
                {a.unlocked && <div className="mt-2 text-xs text-yellow-600 font-medium bg-yellow-50 rounded-full px-2 py-0.5">Unlocked!</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SAFE FOODS TAB */}
      {activeTab === 'safefoods' && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
            <p className="text-amber-800 text-sm font-medium">About safe foods</p>
            <p className="text-amber-700 text-sm mt-1">Add the foods your son reliably accepts. These are used to highlight the safe components in every family meal. No surprises on his plate.</p>
          </div>

          {/* Grouped by category */}
          {categories.map(cat => {
            const foods = safeFoods.filter(f => f.category === cat.id);
            return (
              <div key={cat.id}>
                <div className="flex items-center gap-2 mb-2">
                  <span>{cat.emoji}</span>
                  <span className="font-medium text-slate-700 text-sm">{cat.label}</span>
                  <span className="text-xs text-slate-400">({foods.length})</span>
                </div>
                {foods.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {foods.map(food => (
                      <div key={food.id} className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-1.5">
                        <span className="text-sm text-slate-700">{food.name}</span>
                        <button onClick={() => removeSafeFood(food.id)} className="text-slate-300 hover:text-red-400 text-sm leading-none">×</button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-300 ml-6">None added yet</p>
                )}
              </div>
            );
          })}

          <button
            onClick={() => setShowAddFood(!showAddFood)}
            className="w-full py-3 rounded-2xl border-2 border-dashed border-amber-200 text-amber-500 text-sm font-medium hover:border-amber-300 transition-colors"
          >
            + Add safe food
          </button>

          {showAddFood && (
            <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm space-y-3">
              <input
                placeholder="Food name (e.g. Plain chicken, White rice)"
                value={newFood.name}
                onChange={e => setNewFood(f => ({ ...f, name: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <div className="flex gap-2 flex-wrap">
                {categories.map(cat => (
                  <button
                    key={cat.id}
                    onClick={() => setNewFood(f => ({ ...f, category: cat.id }))}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
                      newFood.category === cat.id ? 'bg-amber-100 border-amber-300 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-500'
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
              <input
                placeholder="Notes (optional — brand, prep method)"
                value={newFood.notes}
                onChange={e => setNewFood(f => ({ ...f, notes: e.target.value }))}
                className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              />
              <button onClick={handleAddFood} className="w-full bg-amber-500 text-white py-3 rounded-xl font-medium text-sm">Add Food</button>
            </div>
          )}

          {safeFoods.length > 0 && (
            <p className="text-xs text-slate-400 text-center">{safeFoods.length} safe food{safeFoods.length !== 1 ? 's' : ''} saved · visible in the meal planner</p>
          )}
        </div>
      )}
    </div>
  );
}
