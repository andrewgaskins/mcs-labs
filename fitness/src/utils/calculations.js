// All weight in lbs, height in inches, body fat as decimal (0.25 = 25%)

export function calcLeanMass(weight, bodyFatPct) {
  return weight * (1 - bodyFatPct / 100);
}

export function calcFatMass(weight, bodyFatPct) {
  return weight * (bodyFatPct / 100);
}

export function calcTargetWeight(leanMass, targetBFPct) {
  return leanMass / (1 - targetBFPct / 100);
}

export function calcFatToLose(weight, currentBF, targetBF) {
  const fatMass = calcFatMass(weight, currentBF);
  const leanMass = calcLeanMass(weight, currentBF);
  const targetWeight = calcTargetWeight(leanMass, targetBF);
  return fatMass - calcFatMass(targetWeight, targetBF);
}

// Harris-Benedict BMR (lbs, inches, years)
export function calcBMR(weight, heightIn, age, sex = 'male') {
  const weightKg = weight * 0.453592;
  const heightCm = heightIn * 2.54;
  if (sex === 'male') {
    return 88.362 + (13.397 * weightKg) + (4.799 * heightCm) - (5.677 * age);
  }
  return 447.593 + (9.247 * weightKg) + (3.098 * heightCm) - (4.330 * age);
}

const activityMultipliers = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
};

export function calcTDEE(weight, heightIn, age, sex = 'male', activity = 'moderate') {
  return Math.round(calcBMR(weight, heightIn, age, sex) * activityMultipliers[activity]);
}

export function calcDailyTarget(tdee, deficit = 500) {
  return tdee - deficit;
}

export function calcWeeksToGoal(fatToLose, lbsPerWeek = 0.75) {
  return Math.ceil(fatToLose / lbsPerWeek);
}

export function calcGoalDate(startDate, weeks) {
  const d = new Date(startDate);
  d.setDate(d.getDate() + weeks * 7);
  return d;
}

export function calcCurrentBodyFat(statsLog, startBF) {
  if (!statsLog || statsLog.length === 0) return startBF;
  const withBF = statsLog.filter(s => s.bodyFat != null && s.bodyFat > 0);
  if (withBF.length === 0) return startBF;
  return withBF[withBF.length - 1].bodyFat;
}

export function calcCurrentWeight(statsLog, startWeight) {
  if (!statsLog || statsLog.length === 0) return startWeight;
  const withWeight = statsLog.filter(s => s.weight != null && s.weight > 0);
  if (withWeight.length === 0) return startWeight;
  return withWeight[withWeight.length - 1].weight;
}

export function calcStreak(habitLog) {
  if (!habitLog || habitLog.length === 0) return 0;
  const today = new Date().toISOString().split('T')[0];
  const sorted = [...habitLog].sort((a, b) => b.date.localeCompare(a.date));
  let streak = 0;
  let current = new Date(today);
  for (const log of sorted) {
    const logDate = log.date;
    const expected = current.toISOString().split('T')[0];
    if (logDate === expected && log.anyCompleted) {
      streak++;
      current.setDate(current.getDate() - 1);
    } else if (logDate === expected) {
      break;
    } else {
      break;
    }
  }
  return streak;
}

export function progressPercent(current, start, target) {
  if (start === target) return 100;
  const total = Math.abs(start - target);
  const done = Math.abs(start - current);
  return Math.min(100, Math.max(0, Math.round((done / total) * 100)));
}

export function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function todayStr() {
  return new Date().toISOString().split('T')[0];
}

export function dayName(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'long' });
}
