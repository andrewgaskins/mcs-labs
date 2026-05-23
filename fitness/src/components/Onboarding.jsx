import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { calcTDEE, calcFatToLose, calcWeeksToGoal, calcLeanMass } from '../utils/calculations';

const steps = ['Welcome', 'You', 'Equipment', 'Ready'];

export default function Onboarding() {
  const { updateProfile } = useApp();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '',
    age: 40,
    heightFt: 5,
    heightIn: 9,
    weight: 190,
    bodyFat: 25,
    targetBodyFat: 16,
    sex: 'male',
    activityLevel: 'moderate',
  });

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const heightInches = form.heightFt * 12 + parseInt(form.heightIn || 0);
  const tdee = calcTDEE(form.weight, heightInches, form.age, form.sex, form.activityLevel);
  const fatToLose = calcFatToLose(form.weight, form.bodyFat, form.targetBodyFat);
  const weeks = calcWeeksToGoal(fatToLose);
  const leanMass = calcLeanMass(form.weight, form.bodyFat);

  function finish() {
    updateProfile({
      ...form,
      heightInches,
      startWeight: form.weight,
      startBodyFat: form.bodyFat,
      startDate: new Date().toISOString().split('T')[0],
      tdee,
      calorieTarget: tdee - 500,
      proteinTarget: Math.round(leanMass),
    });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-slate-100 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md">
        {/* Progress dots */}
        <div className="flex justify-center gap-2 mb-8">
          {steps.map((s, i) => (
            <div
              key={s}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === step ? 'w-8 bg-blue-500' : i < step ? 'w-2 bg-blue-300' : 'w-2 bg-slate-200'
              }`}
            />
          ))}
        </div>

        {step === 0 && (
          <div className="text-center">
            <div className="text-6xl mb-4">💪</div>
            <h1 className="text-3xl font-bold text-slate-800 mb-3">FitFam</h1>
            <p className="text-slate-600 text-lg mb-2">Your family fitness & nutrition plan.</p>
            <p className="text-slate-500 mb-8">Designed to get you to 15–17% body fat with workouts your schedule can handle, and meals your whole family can eat.</p>
            <button
              onClick={() => setStep(1)}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl text-lg font-semibold shadow-lg shadow-blue-200 active:scale-98"
            >
              Let's go →
            </button>
          </div>
        )}

        {step === 1 && (
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">About you</h2>
            <p className="text-slate-500 mb-6">Used to calculate your calorie target and timeline. Nothing leaves this device.</p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Your name</label>
                <input
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                  placeholder="First name"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Age</label>
                  <input type="number" className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    value={form.age} onChange={e => set('age', parseInt(e.target.value))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Sex</label>
                  <select className="w-full border border-slate-200 rounded-xl px-4 py-3 text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    value={form.sex} onChange={e => set('sex', e.target.value)}>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Height</label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex items-center gap-2">
                    <input type="number" className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      value={form.heightFt} onChange={e => set('heightFt', parseInt(e.target.value))} />
                    <span className="text-slate-500 text-sm">ft</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
                      value={form.heightIn} onChange={e => set('heightIn', parseInt(e.target.value))} />
                    <span className="text-slate-500 text-sm">in</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Weight (lbs)</label>
                  <input type="number" className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    value={form.weight} onChange={e => set('weight', parseFloat(e.target.value))} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Body fat %</label>
                  <input type="number" className="w-full border border-slate-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-300"
                    value={form.bodyFat} onChange={e => set('bodyFat', parseFloat(e.target.value))} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Target body fat %</label>
                <div className="flex gap-3">
                  {[15, 16, 17].map(pct => (
                    <button key={pct}
                      onClick={() => set('targetBodyFat', pct)}
                      className={`flex-1 py-3 rounded-xl font-medium border transition-colors ${
                        form.targetBodyFat === pct
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-200'
                      }`}
                    >{pct}%</button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="bg-blue-50 rounded-2xl p-4 mt-2">
                <p className="text-blue-800 font-semibold mb-1">Your roadmap</p>
                <p className="text-blue-700 text-sm">Fat to lose: <strong>{fatToLose.toFixed(1)} lbs</strong></p>
                <p className="text-blue-700 text-sm">Timeline: <strong>~{weeks} weeks</strong> at 0.75 lbs/week</p>
                <p className="text-blue-700 text-sm">Daily calories: <strong>~{tdee - 500} kcal</strong></p>
                <p className="text-blue-700 text-sm">Daily protein: <strong>~{Math.round(leanMass)}g</strong></p>
              </div>
            </div>
            <button onClick={() => setStep(2)}
              className="w-full mt-6 bg-blue-600 text-white py-4 rounded-2xl text-lg font-semibold shadow-lg shadow-blue-200">
              Continue →
            </button>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-2xl font-bold text-slate-800 mb-1">Your equipment</h2>
            <p className="text-slate-500 mb-6">Your program is built around what you have.</p>
            <div className="space-y-3">
              {[
                { icon: '🚣', title: 'Concept2 Rower', desc: 'The best cardio machine for fat loss. Low impact, total body.', checked: true },
                { icon: '🏋️', title: 'Adjustable Dumbbells', desc: 'Full gym in one pair. Progressive overload built in.', checked: true },
              ].map(item => (
                <div key={item.title} className={`flex items-start gap-4 p-4 rounded-2xl border-2 ${item.checked ? 'border-blue-200 bg-blue-50' : 'border-slate-100 bg-white'}`}>
                  <span className="text-3xl">{item.icon}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-slate-800">{item.title}</p>
                    <p className="text-sm text-slate-500">{item.desc}</p>
                  </div>
                  {item.checked && <span className="text-blue-500 text-xl">✓</span>}
                </div>
              ))}
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mt-4">
              <p className="text-amber-800 text-sm font-medium">Morning routine approach</p>
              <p className="text-amber-700 text-sm mt-1">Week 1: just 10 minutes. Week 4: 25 minutes. Week 8+: full 40-min sessions. You build into it — no shock to the system.</p>
            </div>
            <button onClick={() => setStep(3)}
              className="w-full mt-6 bg-blue-600 text-white py-4 rounded-2xl text-lg font-semibold shadow-lg shadow-blue-200">
              Continue →
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="text-center">
            <div className="text-6xl mb-4">🎯</div>
            <h2 className="text-2xl font-bold text-slate-800 mb-3">
              {form.name ? `Ready, ${form.name}?` : 'Ready to start?'}
            </h2>
            <p className="text-slate-600 mb-6">Your 16-week program is loaded. Workouts, meals, and accountability — all in one place. The family meals are designed so your son always has safe options on the plate.</p>
            <div className="bg-slate-100 rounded-2xl p-4 text-left mb-6 space-y-2">
              <div className="flex justify-between text-sm"><span className="text-slate-500">Starting body fat</span><span className="font-semibold text-slate-800">{form.bodyFat}%</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Target body fat</span><span className="font-semibold text-blue-600">{form.targetBodyFat}%</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Program length</span><span className="font-semibold text-slate-800">16 weeks</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Daily calories</span><span className="font-semibold text-slate-800">{tdee - 500}</span></div>
              <div className="flex justify-between text-sm"><span className="text-slate-500">Daily protein</span><span className="font-semibold text-slate-800">{Math.round(leanMass)}g</span></div>
            </div>
            <button onClick={finish}
              className="w-full bg-blue-600 text-white py-4 rounded-2xl text-lg font-semibold shadow-lg shadow-blue-200">
              Start Program →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
