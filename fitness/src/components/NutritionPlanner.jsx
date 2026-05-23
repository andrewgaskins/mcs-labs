import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { weeklyPlan, getMeal, breakfasts, lunches, dinners, snacks } from '../data/meals';

const mealTypes = ['breakfast', 'lunch', 'dinner', 'snack'];
const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function NutritionPlanner() {
  const { profile, safeFoods, todayMeals, mealLog, logMeal } = useApp();
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [activeDay, setActiveDay] = useState(() => {
    const dow = new Date().getDay();
    return dow === 0 ? 6 : dow - 1;
  });
  const [familyMode, setFamilyMode] = useState(true);

  const todayPlan = weeklyPlan[activeDay];
  const todayStr = new Date().toISOString().split('T')[0];
  const todayDow = new Date().getDay();
  const activeIsToday = activeDay === (todayDow === 0 ? 6 : todayDow - 1);

  const dayLog = mealLog.find(m => m.date === todayStr) || {};

  const dailyTotals = mealTypes.reduce((acc, type) => {
    const meal = getMeal(todayPlan?.[type]);
    if (meal) {
      acc.calories += meal.calories;
      acc.protein += meal.protein;
      acc.carbs += meal.carbs;
      acc.fat += meal.fat;
    }
    return acc;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });

  const mealEmojis = { breakfast: '🌅', lunch: '☀️', dinner: '🌙', snack: '🍎' };

  return (
    <div className="pb-20 px-4 pt-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Nutrition</h1>
          <p className="text-slate-500 text-sm">Target: {profile?.calorieTarget || 2200} kcal · {profile?.proteinTarget || 140}g protein</p>
        </div>
        <button
          onClick={() => setFamilyMode(!familyMode)}
          className={`text-xs px-3 py-2 rounded-xl font-medium border transition-colors ${
            familyMode ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-slate-100 text-slate-500 border-slate-200'
          }`}
        >
          {familyMode ? '👨‍👩‍👦 Family mode' : 'My view'}
        </button>
      </div>

      {familyMode && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
          <p className="text-amber-800 text-sm font-medium">Family mode on</p>
          <p className="text-amber-700 text-sm">Each meal shows the safe components for your son. Same ingredients — different assembly for him.</p>
        </div>
      )}

      {/* Day selector */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1">
        {dayNames.map((name, i) => {
          const isToday = i === (todayDow === 0 ? 6 : todayDow - 1);
          return (
            <button
              key={name}
              onClick={() => setActiveDay(i)}
              className={`shrink-0 px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                i === activeDay
                  ? 'bg-blue-600 text-white'
                  : isToday
                  ? 'bg-blue-50 text-blue-600 border border-blue-200'
                  : 'bg-white text-slate-500 border border-slate-100'
              }`}
            >
              {name.slice(0, 3)}
            </button>
          );
        })}
      </div>

      {/* Daily macro summary */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Cal', val: dailyTotals.calories, target: profile?.calorieTarget || 2200, unit: '' },
          { label: 'Protein', val: dailyTotals.protein, target: profile?.proteinTarget || 140, unit: 'g' },
          { label: 'Carbs', val: dailyTotals.carbs, target: null, unit: 'g' },
          { label: 'Fat', val: dailyTotals.fat, target: null, unit: 'g' },
        ].map(({ label, val, target }) => (
          <div key={label} className="bg-white rounded-xl border border-slate-100 p-2.5 text-center shadow-sm">
            <p className="text-xs text-slate-400">{label}</p>
            <p className={`font-bold text-base ${target && val > target * 1.1 ? 'text-red-500' : 'text-slate-800'}`}>{val}</p>
            {target && <p className="text-xs text-slate-300">/ {target}</p>}
          </div>
        ))}
      </div>

      {/* Meals for the day */}
      <div className="space-y-3">
        {mealTypes.map(type => {
          const mealId = todayPlan?.[type];
          const meal = getMeal(mealId);
          const isLogged = activeIsToday && dayLog[type];
          return (
            <div
              key={type}
              className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden transition-all cursor-pointer ${
                isLogged ? 'border-green-200' : 'border-slate-100 hover:border-blue-200'
              }`}
              onClick={() => meal && setSelectedMeal(meal)}
            >
              <div className="p-4">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{mealEmojis[type]}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{type}</p>
                    <p className="font-semibold text-slate-800 truncate">{meal?.name || '—'}</p>
                    <p className="text-xs text-slate-400 mt-0.5">{meal?.calories} kcal · {meal?.protein}g protein · {meal?.prepTime} min prep</p>
                  </div>
                  {activeIsToday && (
                    <button
                      onClick={e => { e.stopPropagation(); logMeal(type, !dayLog[type]); }}
                      className={`shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                        isLogged ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'
                      }`}
                    >
                      {isLogged && <span className="text-sm">✓</span>}
                    </button>
                  )}
                </div>

                {familyMode && meal?.safeComponents && (
                  <div className="mt-2 ml-11 bg-amber-50 rounded-xl px-3 py-2">
                    <p className="text-xs font-medium text-amber-700 mb-1">Son's plate (safe components):</p>
                    <div className="flex flex-wrap gap-1">
                      {meal.safeComponents.map(comp => (
                        <span key={comp} className="text-xs bg-white border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full">{comp}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Meal detail sheet */}
      {selectedMeal && (
        <MealDetail meal={selectedMeal} onClose={() => setSelectedMeal(null)} familyMode={familyMode} safeFoods={safeFoods} />
      )}

      {/* Safe food note */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3">
        <p className="text-slate-600 text-sm font-medium mb-1">Neurodiverse-friendly strategy</p>
        <p className="text-slate-500 text-sm">Every meal above uses plain, single-texture components that can be served separated on the plate. The deconstructed approach means one meal, two assemblies — no extra cooking.</p>
        <button className="text-blue-600 text-sm font-medium mt-2">Manage safe foods →</button>
      </div>
    </div>
  );
}

function MealDetail({ meal, onClose, familyMode, safeFoods }) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-800 flex-1 pr-4">{meal.name}</h2>
            <button onClick={onClose} className="text-slate-400 text-2xl leading-none">×</button>
          </div>

          {/* Macros */}
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              { label: 'Calories', val: meal.calories },
              { label: 'Protein', val: `${meal.protein}g` },
              { label: 'Carbs', val: `${meal.carbs}g` },
              { label: 'Fat', val: `${meal.fat}g` },
            ].map(({ label, val }) => (
              <div key={label} className="bg-slate-50 rounded-xl p-2.5 text-center">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="font-semibold text-slate-800 text-sm">{val}</p>
              </div>
            ))}
          </div>

          {/* Prep time */}
          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <span>⏱</span><span>{meal.prepTime} min prep</span>
          </div>

          {/* Ingredients */}
          {meal.ingredients && (
            <div className="mb-4">
              <p className="font-semibold text-slate-700 mb-2">Ingredients</p>
              <ul className="space-y-1">
                {meal.ingredients.map(ing => (
                  <li key={ing} className="flex items-center gap-2 text-sm text-slate-600">
                    <span className="w-1.5 h-1.5 bg-slate-400 rounded-full shrink-0" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Instructions */}
          {meal.instructions && (
            <div className="mb-4">
              <p className="font-semibold text-slate-700 mb-2">Instructions</p>
              <ol className="space-y-2">
                {meal.instructions.map((step, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
                    <span className="shrink-0 w-5 h-5 bg-slate-100 text-slate-500 rounded-full flex items-center justify-center text-xs font-medium mt-0.5">{i + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Family note */}
          {familyMode && meal.familyNote && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 mb-4">
              <p className="text-amber-800 text-sm font-medium mb-1">Family assembly</p>
              <p className="text-amber-700 text-sm">{meal.familyNote}</p>
              {meal.safeComponents && (
                <div className="mt-2">
                  <p className="text-amber-700 text-xs font-medium mb-1">Son's safe components:</p>
                  <div className="flex flex-wrap gap-1">
                    {meal.safeComponents.map(comp => (
                      <span key={comp} className="text-xs bg-white border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full">{comp}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
