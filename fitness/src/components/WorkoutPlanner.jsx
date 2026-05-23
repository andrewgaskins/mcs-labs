import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { getCurrentWeek, programWeeks, getTodayWorkout } from '../data/program';
import { getWorkout, allWorkouts } from '../data/workouts';

const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayNamesFull = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function WorkoutPlanner() {
  const { profile, workoutLog, logWorkout } = useApp();
  const [selected, setSelected] = useState(null);

  const weekNum = getCurrentWeek(profile?.startDate);
  const weekData = programWeeks[weekNum - 1];
  const todayDow = new Date().getDay();

  const schedule = weekData?.schedule || {};

  function isCompleted(workoutId) {
    const today = new Date().toISOString().split('T')[0];
    return workoutLog.some(w => w.workoutId === workoutId && w.completed && w.date === today);
  }

  return (
    <div className="pb-20 px-4 pt-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Workouts</h1>
        <p className="text-slate-500 text-sm">Week {weekNum} · {weekData?.phase} phase</p>
      </div>

      {weekData?.notes && (
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3">
          <p className="text-blue-800 text-sm">{weekData.notes}</p>
        </div>
      )}

      {/* Weekly schedule */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100">
          <h2 className="font-semibold text-slate-700">This week</h2>
        </div>
        {dayNamesFull.map((name, dow) => {
          const workoutId = schedule[dow];
          const workout = workoutId ? getWorkout(workoutId) : null;
          const isToday = dow === todayDow;
          const done = workoutId ? isCompleted(workoutId) : false;
          return (
            <div
              key={dow}
              onClick={() => workout && setSelected(workout)}
              className={`flex items-center gap-3 px-4 py-3 border-b last:border-0 border-slate-50 ${
                isToday ? 'bg-blue-50' : ''
              } ${workout ? 'cursor-pointer hover:bg-slate-50' : ''}`}
            >
              <div className={`w-10 text-center shrink-0 ${isToday ? 'text-blue-600' : 'text-slate-400'}`}>
                <p className={`text-xs font-semibold uppercase ${isToday ? 'text-blue-600' : 'text-slate-400'}`}>{dayNames[dow]}</p>
              </div>
              {workout ? (
                <>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium text-sm truncate ${done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {workout.name}
                    </p>
                    <p className="text-xs text-slate-400">{workout.duration} min · {workout.type === 'rower' ? '🚣 Rower' : '🏋️ Dumbbells'}</p>
                  </div>
                  <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center ${
                    done ? 'bg-green-500 border-green-500 text-white' : isToday ? 'border-blue-300' : 'border-slate-200'
                  }`}>
                    {done && <span className="text-xs">✓</span>}
                  </div>
                </>
              ) : (
                <div className="flex-1">
                  <p className="text-sm text-slate-400 italic">Rest day</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Workout detail sheet */}
      {selected && (
        <WorkoutDetail workout={selected} onClose={() => setSelected(null)} onComplete={logWorkout} isCompleted={isCompleted(selected.id)} />
      )}

      {/* All workouts library */}
      <div>
        <h2 className="font-semibold text-slate-700 mb-3">Workout library</h2>
        <div className="space-y-2">
          {['rower', 'dumbbells'].map(type => (
            <div key={type}>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-2">
                {type === 'rower' ? '🚣 Rower' : '🏋️ Dumbbells'}
              </p>
              {allWorkouts.filter(w => w.type === type).map(w => (
                <button
                  key={w.id}
                  onClick={() => setSelected(w)}
                  className="w-full bg-white rounded-xl border border-slate-100 px-4 py-3 flex items-center gap-3 mb-2 text-left hover:border-blue-200 transition-colors shadow-sm"
                >
                  <div className="flex-1">
                    <p className="font-medium text-slate-800 text-sm">{w.name}</p>
                    <p className="text-xs text-slate-400">{w.duration} min · ~{w.calories} kcal · {w.level}</p>
                  </div>
                  <span className="text-slate-300">→</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function WorkoutDetail({ workout, onClose, onComplete, isCompleted }) {
  const [started, setStarted] = useState(false);
  const [checkedSteps, setCheckedSteps] = useState({});
  const [notes, setNotes] = useState('');

  function toggleStep(i) {
    setCheckedSteps(prev => ({ ...prev, [i]: !prev[i] }));
  }

  function handleComplete() {
    onComplete(workout.id, true, notes);
    onClose();
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl w-full max-w-md max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                {workout.type === 'rower' ? 'Rower' : 'Dumbbells'}
              </span>
              <h2 className="text-xl font-bold text-slate-800 mt-1">{workout.name}</h2>
              <p className="text-slate-500 text-sm">{workout.description}</p>
            </div>
            <button onClick={onClose} className="text-slate-400 text-2xl leading-none">×</button>
          </div>

          <div className="flex gap-3 mb-5">
            {[
              { label: 'Duration', val: `${workout.duration} min` },
              { label: 'Calories', val: `~${workout.calories}` },
              { label: 'Level', val: workout.level },
            ].map(({ label, val }) => (
              <div key={label} className="flex-1 bg-slate-50 rounded-xl p-2.5 text-center">
                <p className="text-xs text-slate-400">{label}</p>
                <p className="font-semibold text-slate-700 text-sm">{val}</p>
              </div>
            ))}
          </div>

          {workout.type === 'rower' && (
            <div className="mb-4 bg-blue-50 rounded-xl p-3">
              <div className="grid grid-cols-2 gap-2 text-sm">
                {workout.targetPace && <div><span className="text-blue-400 text-xs">Target pace</span><p className="font-medium text-blue-800">{workout.targetPace}</p></div>}
                {workout.strokeRate && <div><span className="text-blue-400 text-xs">Stroke rate</span><p className="font-medium text-blue-800">{workout.strokeRate}</p></div>}
              </div>
            </div>
          )}

          {workout.type === 'rower' && workout.steps && (
            <div className="mb-4">
              <p className="font-semibold text-slate-700 mb-2">Steps</p>
              <div className="space-y-2">
                {workout.steps.map((step, i) => (
                  <button
                    key={i}
                    onClick={() => toggleStep(i)}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                      checkedSteps[i] ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <div className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                      checkedSteps[i] ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300'
                    }`}>
                      {checkedSteps[i] && <span className="text-xs">✓</span>}
                    </div>
                    <span className="text-sm text-slate-700">{step}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {workout.type === 'dumbbells' && workout.exercises && (
            <div className="mb-4">
              <p className="font-semibold text-slate-700 mb-2">Exercises</p>
              <div className="space-y-2">
                {workout.exercises.map((ex, i) => (
                  <button
                    key={i}
                    onClick={() => toggleStep(i)}
                    className={`w-full flex items-start gap-3 p-3 rounded-xl border text-left transition-all ${
                      checkedSteps[i] ? 'bg-green-50 border-green-200' : 'bg-white border-slate-100'
                    }`}
                  >
                    <div className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 text-xs font-bold ${
                      checkedSteps[i] ? 'bg-green-500 border-green-500 text-white' : 'border-slate-300 text-slate-400'
                    }`}>
                      {checkedSteps[i] ? '✓' : i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-slate-800 text-sm">{ex.name}</p>
                        <p className="text-sm text-slate-500">{ex.sets}×{ex.reps}</p>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{ex.tip}</p>
                      <div className="flex gap-1 mt-1 flex-wrap">
                        {ex.muscles.map(m => (
                          <span key={m} className="text-xs bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-full">{m}</span>
                        ))}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <textarea
            placeholder="Notes (optional)..."
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-300 mb-4"
            rows={2}
          />

          <button
            onClick={handleComplete}
            className={`w-full py-4 rounded-2xl text-white font-semibold text-lg transition-colors ${
              isCompleted ? 'bg-green-500' : 'bg-blue-600 shadow-lg shadow-blue-200'
            }`}
          >
            {isCompleted ? '✓ Completed' : 'Mark as Complete'}
          </button>
        </div>
      </div>
    </div>
  );
}
