import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { todayStr, calcStreak } from '../utils/calculations';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [profile, setProfile] = useLocalStorage('ff_profile', null);
  const [statsLog, setStatsLog] = useLocalStorage('ff_stats', []);
  const [workoutLog, setWorkoutLog] = useLocalStorage('ff_workouts', []);
  const [mealLog, setMealLog] = useLocalStorage('ff_meals', []);
  const [habitLog, setHabitLog] = useLocalStorage('ff_habits', []);
  const [safeFoods, setSafeFoods] = useLocalStorage('ff_safefoods', []);
  const [goals, setGoals] = useLocalStorage('ff_goals', []);

  const today = todayStr();

  const todayHabits = habitLog.find(h => h.date === today) || {
    date: today,
    drankWater: false,
    completedWorkout: false,
    trackedMeals: false,
    noLateSnacking: false,
    anyCompleted: false,
  };

  const todayMeals = mealLog.find(m => m.date === today) || {
    date: today,
    breakfast: false,
    lunch: false,
    dinner: false,
    snack: false,
  };

  const todayWorkout = workoutLog.find(w => w.date === today);

  const streak = calcStreak(habitLog);

  function updateProfile(data) {
    setProfile(prev => ({ ...prev, ...data }));
  }

  function logStats(weight, bodyFat) {
    setStatsLog(prev => {
      const existing = prev.findIndex(s => s.date === today);
      const entry = { date: today, weight: parseFloat(weight) || null, bodyFat: parseFloat(bodyFat) || null };
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], ...entry };
        return updated;
      }
      return [...prev, entry];
    });
  }

  function logWorkout(workoutId, completed = true, notes = '') {
    setWorkoutLog(prev => {
      const existing = prev.findIndex(w => w.date === today && w.workoutId === workoutId);
      const entry = { date: today, workoutId, completed, notes };
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = entry;
        return updated;
      }
      return [...prev, entry];
    });
    updateHabit('completedWorkout', true);
  }

  function logMeal(mealType, completed) {
    setMealLog(prev => {
      const existing = prev.findIndex(m => m.date === today);
      if (existing >= 0) {
        const updated = [...prev];
        updated[existing] = { ...updated[existing], [mealType]: completed };
        return updated;
      }
      return [...prev, { date: today, breakfast: false, lunch: false, dinner: false, snack: false, [mealType]: completed }];
    });
  }

  function updateHabit(habitKey, value) {
    setHabitLog(prev => {
      const existing = prev.findIndex(h => h.date === today);
      const current = existing >= 0 ? prev[existing] : { date: today, drankWater: false, completedWorkout: false, trackedMeals: false, noLateSnacking: false };
      const updated = { ...current, [habitKey]: value };
      updated.anyCompleted = Object.values(updated).some(v => v === true);
      if (existing >= 0) {
        const arr = [...prev];
        arr[existing] = updated;
        return arr;
      }
      return [...prev, updated];
    });
  }

  function addSafeFood(food) {
    setSafeFoods(prev => [...prev, { id: Date.now().toString(), ...food }]);
  }

  function removeSafeFood(id) {
    setSafeFoods(prev => prev.filter(f => f.id !== id));
  }

  function addGoal(goal) {
    setGoals(prev => [...prev, { id: Date.now().toString(), createdAt: today, ...goal }]);
  }

  function updateGoal(id, data) {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, ...data } : g));
  }

  function removeGoal(id) {
    setGoals(prev => prev.filter(g => g.id !== id));
  }

  return (
    <AppContext.Provider value={{
      profile, statsLog, workoutLog, mealLog, habitLog, safeFoods, goals,
      today, todayHabits, todayMeals, todayWorkout, streak,
      updateProfile, logStats, logWorkout, logMeal, updateHabit,
      addSafeFood, removeSafeFood, addGoal, updateGoal, removeGoal,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
