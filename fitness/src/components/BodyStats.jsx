import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { calcLeanMass, calcFatMass, calcCurrentBodyFat, calcCurrentWeight, progressPercent, formatDate } from '../utils/calculations';

export default function BodyStats() {
  const { profile, statsLog, logStats } = useApp();
  const [weight, setWeight] = useState('');
  const [bodyFat, setBodyFat] = useState('');
  const [saved, setSaved] = useState(false);

  const startBF = profile?.startBodyFat || 25;
  const startWeight = profile?.startWeight || 190;
  const targetBF = profile?.targetBodyFat || 16;

  const currentBF = calcCurrentBodyFat(statsLog, startBF);
  const currentWeight = calcCurrentWeight(statsLog, startWeight);
  const currentLean = calcLeanMass(currentWeight, currentBF);
  const currentFat = calcFatMass(currentWeight, currentBF);
  const progress = progressPercent(currentBF, startBF, targetBF);

  // Build chart data — include start point even if no logs
  const chartData = [
    { date: profile?.startDate || new Date().toISOString().split('T')[0], bodyFat: startBF, weight: startWeight, label: 'Start' },
    ...statsLog
      .filter(s => s.bodyFat || s.weight)
      .map(s => ({
        date: s.date,
        bodyFat: s.bodyFat || null,
        weight: s.weight || null,
        label: formatDate(s.date),
      })),
  ].sort((a, b) => a.date.localeCompare(b.date));

  function handleSave() {
    if (!weight && !bodyFat) return;
    logStats(weight, bodyFat);
    setSaved(true);
    setWeight('');
    setBodyFat('');
    setTimeout(() => setSaved(false), 2000);
  }

  const bfDelta = currentBF - startBF;
  const weightDelta = currentWeight - startWeight;

  return (
    <div className="pb-20 px-4 pt-6 space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Progress</h1>
        <p className="text-slate-500 text-sm">
          {profile?.startDate ? `Started ${formatDate(profile.startDate)}` : 'Track your transformation'}
        </p>
      </div>

      {/* Key stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Body Fat</p>
          <div className="flex items-end gap-1 mt-1">
            <span className="text-3xl font-bold text-slate-800">{currentBF.toFixed(1)}</span>
            <span className="text-slate-400 pb-1">%</span>
          </div>
          <p className={`text-sm font-medium mt-0.5 ${bfDelta < 0 ? 'text-green-600' : bfDelta > 0 ? 'text-red-500' : 'text-slate-400'}`}>
            {bfDelta === 0 ? 'No change yet' : bfDelta < 0 ? `↓ ${Math.abs(bfDelta).toFixed(1)}% lost` : `↑ ${bfDelta.toFixed(1)}% gained`}
          </p>
          <p className="text-xs text-slate-300 mt-0.5">Goal: {targetBF}%</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-xs text-slate-400 uppercase tracking-wide font-medium">Weight</p>
          <div className="flex items-end gap-1 mt-1">
            <span className="text-3xl font-bold text-slate-800">{currentWeight.toFixed(1)}</span>
            <span className="text-slate-400 pb-1">lbs</span>
          </div>
          <p className={`text-sm font-medium mt-0.5 ${weightDelta < 0 ? 'text-green-600' : weightDelta > 0 ? 'text-orange-500' : 'text-slate-400'}`}>
            {weightDelta === 0 ? 'No change yet' : weightDelta < 0 ? `↓ ${Math.abs(weightDelta).toFixed(1)} lbs` : `↑ ${weightDelta.toFixed(1)} lbs`}
          </p>
          <p className="text-xs text-slate-300 mt-0.5">Start: {startWeight} lbs</p>
        </div>
      </div>

      {/* Lean/fat breakdown */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <p className="text-sm font-semibold text-slate-700 mb-3">Body composition</p>
        <div className="flex h-3 rounded-full overflow-hidden mb-2">
          <div className="bg-blue-500" style={{ width: `${100 - currentBF}%` }} />
          <div className="bg-orange-300" style={{ width: `${currentBF}%` }} />
        </div>
        <div className="flex justify-between text-xs text-slate-400">
          <span>Lean mass: {currentLean.toFixed(1)} lbs ({(100 - currentBF).toFixed(1)}%)</span>
          <span>Fat: {currentFat.toFixed(1)} lbs</span>
        </div>
        <div className="mt-3 flex items-center gap-2">
          <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-blue-400 to-green-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-sm font-semibold text-blue-600">{progress}%</span>
        </div>
        <p className="text-xs text-slate-400 mt-1 text-center">Progress to goal</p>
      </div>

      {/* Body fat chart */}
      {chartData.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-3">Body fat trend</p>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={chartData}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis domain={[targetBF - 2, startBF + 2]} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                formatter={(val) => [`${val?.toFixed(1)}%`, 'Body fat']}
              />
              <ReferenceLine y={targetBF} stroke="#22c55e" strokeDasharray="4 4" label={{ value: 'Goal', fill: '#22c55e', fontSize: 10 }} />
              <Line type="monotone" dataKey="bodyFat" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6' }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Weight chart */}
      {chartData.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <p className="text-sm font-semibold text-slate-700 mb-3">Weight trend</p>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={chartData}>
              <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis domain={['dataMin - 5', 'dataMax + 3']} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 12 }}
                formatter={(val) => [`${val?.toFixed(1)} lbs`, 'Weight']}
              />
              <Line type="monotone" dataKey="weight" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4, fill: '#8b5cf6' }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Log entry */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
        <h2 className="font-semibold text-slate-700 mb-3">Log today's stats</h2>
        <div className="flex gap-3 mb-3">
          <div className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">Weight (lbs)</label>
            <input
              type="number"
              placeholder={currentWeight.toFixed(1)}
              value={weight}
              onChange={e => setWeight(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-slate-400 mb-1 block">Body fat %</label>
            <input
              type="number"
              placeholder={currentBF.toFixed(1)}
              value={bodyFat}
              onChange={e => setBodyFat(e.target.value)}
              className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300 text-sm"
            />
          </div>
        </div>
        <button
          onClick={handleSave}
          className={`w-full py-3 rounded-xl font-semibold transition-colors ${
            saved ? 'bg-green-500 text-white' : 'bg-blue-600 text-white'
          }`}
        >
          {saved ? '✓ Saved!' : 'Save'}
        </button>
        <p className="text-xs text-slate-400 mt-2 text-center">Best measured in the morning, fasted. Log weekly is fine.</p>
      </div>

      {/* History log */}
      {statsLog.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-50">
            <h2 className="font-semibold text-slate-700">History</h2>
          </div>
          {[...statsLog].reverse().slice(0, 10).map((entry, i) => (
            <div key={i} className="flex items-center justify-between px-4 py-3 border-b last:border-0 border-slate-50">
              <span className="text-sm text-slate-500">{formatDate(entry.date)}</span>
              <div className="flex gap-4 text-sm">
                {entry.weight && <span className="text-slate-700 font-medium">{entry.weight} lbs</span>}
                {entry.bodyFat && <span className="text-blue-600 font-medium">{entry.bodyFat}% BF</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
