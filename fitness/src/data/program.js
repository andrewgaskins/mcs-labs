// 16-week progressive program
// Each week has workouts assigned to days of the week (0=Sun, 1=Mon... 6=Sat)
// Morning phase ramps up gradually — starting with just showing up for 10 min

export const programWeeks = [
  // PHASE 1: Foundation (Weeks 1-2) — Just build the habit
  {
    week: 1,
    phase: 'Foundation',
    phaseDescription: 'Building the morning habit. 3 short sessions. Focus on form, not intensity.',
    schedule: { 1: 'row_easy_10', 3: 'db_fullbody_a', 5: 'row_easy_10' },
    notes: 'The most important thing this week: just show up. Duration is short on purpose.',
    calorieTarget: 2200,
    proteinTarget: 140,
  },
  {
    week: 2,
    phase: 'Foundation',
    phaseDescription: 'Same structure, slightly longer row. Getting consistent.',
    schedule: { 1: 'row_easy_15', 3: 'db_fullbody_b', 5: 'row_easy_15' },
    notes: 'If you hit all 3 sessions this week, you\'ve built the habit. That\'s the win.',
    calorieTarget: 2200,
    proteinTarget: 140,
  },

  // PHASE 2: Building (Weeks 3-6) — Add volume, stay consistent
  {
    week: 3,
    phase: 'Building',
    phaseDescription: 'Adding a fourth session. Rows getting longer.',
    schedule: { 1: 'row_steady_20', 2: 'db_fullbody_a', 4: 'db_fullbody_b', 6: 'row_easy_15' },
    notes: 'Four sessions feels like a lot at first. It gets easier by week 5.',
    calorieTarget: 2200,
    proteinTarget: 145,
  },
  {
    week: 4,
    phase: 'Building',
    phaseDescription: 'First interval session. This is where you start burning serious fat.',
    schedule: { 1: 'row_intervals_3x5', 2: 'db_upper_push', 4: 'db_lower_a', 6: 'row_steady_20' },
    notes: 'The interval row will be hard. That\'s the point. Go at your pace, not the pace on the card.',
    calorieTarget: 2150,
    proteinTarget: 145,
  },
  {
    week: 5,
    phase: 'Building',
    phaseDescription: 'Consolidating the 4-day routine with slightly heavier weights.',
    schedule: { 1: 'row_steady_25', 2: 'db_upper_pull', 4: 'db_lower_b', 5: 'row_intervals_3x5' },
    notes: 'Aim to go slightly heavier on dumbbells than week 3. Progressive overload builds muscle.',
    calorieTarget: 2150,
    proteinTarget: 148,
  },
  {
    week: 6,
    phase: 'Building',
    phaseDescription: 'Deload week — lighter, shorter, recover.',
    schedule: { 1: 'row_easy_15', 3: 'db_fullbody_a', 5: 'row_easy_15' },
    notes: 'Deload weeks are not weakness — they\'re when your body actually adapts and gets stronger.',
    calorieTarget: 2200,
    proteinTarget: 140,
  },

  // PHASE 3: Development (Weeks 7-12) — Real gains
  {
    week: 7,
    phase: 'Development',
    phaseDescription: 'Back to 4 sessions with new intensity.',
    schedule: { 1: 'row_steady_25', 2: 'db_upper_push', 4: 'db_lower_a', 6: 'row_intervals_4x4' },
    notes: 'You should feel noticeably fitter than week 1. The 4x4 intervals are tough but manageable now.',
    calorieTarget: 2100,
    proteinTarget: 150,
  },
  {
    week: 8,
    phase: 'Development',
    phaseDescription: 'Full week with all workout types.',
    schedule: { 1: 'row_intervals_4x4', 2: 'db_upper_pull', 4: 'db_lower_b', 5: 'row_steady_30', 0: 'db_fullbody_a' },
    notes: '5 sessions is ambitious. Do what you can — 4 is a win, 5 is a bonus.',
    calorieTarget: 2100,
    proteinTarget: 150,
  },
  {
    week: 9,
    phase: 'Development',
    phaseDescription: 'Heavy dumbbell week. Push the weights up.',
    schedule: { 1: 'row_steady_30', 2: 'db_upper_push', 4: 'db_lower_a', 5: 'row_intervals_4x4' },
    notes: 'If you can do 12 reps comfortably on everything, increase the weight next session.',
    calorieTarget: 2100,
    proteinTarget: 152,
  },
  {
    week: 10,
    phase: 'Development',
    phaseDescription: 'Varied rowing — keeping adaptation strong.',
    schedule: { 1: 'row_pyramid', 2: 'db_upper_pull', 4: 'db_lower_b', 6: 'row_steady_25' },
    notes: 'The pyramid row is fun — varied effort keeps you mentally in it.',
    calorieTarget: 2050,
    proteinTarget: 152,
  },
  {
    week: 11,
    phase: 'Development',
    phaseDescription: 'Peak intensity week.',
    schedule: { 1: 'row_intervals_4x4', 2: 'db_upper_push', 3: 'row_steady_30', 4: 'db_lower_a', 6: 'db_lower_b' },
    notes: 'This is the hardest week. Trust the work you\'ve put in.',
    calorieTarget: 2050,
    proteinTarget: 155,
  },
  {
    week: 12,
    phase: 'Development',
    phaseDescription: 'Deload week. Earned rest.',
    schedule: { 1: 'row_easy_15', 3: 'db_fullbody_b', 5: 'row_steady_20' },
    notes: 'Deload again. By now you\'re at or near the halfway point on body fat. Celebrate that.',
    calorieTarget: 2200,
    proteinTarget: 140,
  },

  // PHASE 4: Performance (Weeks 13-16) — Finishing strong
  {
    week: 13,
    phase: 'Performance',
    phaseDescription: 'Final phase begins. You\'re fit enough to push.',
    schedule: { 1: 'row_steady_30', 2: 'db_upper_push', 4: 'db_lower_a', 5: 'row_intervals_4x4', 0: 'db_upper_pull' },
    notes: 'Body fat should be dropping noticeably. Keep protein high to preserve muscle.',
    calorieTarget: 2050,
    proteinTarget: 155,
  },
  {
    week: 14,
    phase: 'Performance',
    phaseDescription: 'Maintaining 5-session volume at high quality.',
    schedule: { 1: 'row_intervals_4x4', 2: 'db_upper_pull', 3: 'row_steady_25', 4: 'db_lower_b', 6: 'db_fullbody_a' },
    notes: 'You now train more than most people ever will. That\'s your new normal.',
    calorieTarget: 2050,
    proteinTarget: 155,
  },
  {
    week: 15,
    phase: 'Performance',
    phaseDescription: 'The final push.',
    schedule: { 1: 'row_pyramid', 2: 'db_upper_push', 3: 'row_steady_30', 4: 'db_lower_a', 5: 'db_upper_pull' },
    notes: 'Almost there. This week\'s effort shows up on the scale in 2-3 weeks.',
    calorieTarget: 2000,
    proteinTarget: 155,
  },
  {
    week: 16,
    phase: 'Performance',
    phaseDescription: 'Final week. Leave everything on the floor.',
    schedule: { 1: 'row_steady_30', 2: 'db_lower_b', 4: 'db_upper_push', 5: 'row_intervals_4x4' },
    notes: 'Week 16. You did it. Take a progress photo. Schedule your body fat measurement.',
    calorieTarget: 2000,
    proteinTarget: 155,
  },
];

export const getCurrentWeek = (startDate) => {
  if (!startDate) return 1;
  const start = new Date(startDate);
  const now = new Date();
  const diffMs = now - start;
  const diffWeeks = Math.floor(diffMs / (7 * 24 * 60 * 60 * 1000)) + 1;
  return Math.min(Math.max(diffWeeks, 1), 16);
};

export const getTodayWorkout = (startDate) => {
  const weekNum = getCurrentWeek(startDate);
  const weekData = programWeeks[weekNum - 1];
  if (!weekData) return null;
  const dayOfWeek = new Date().getDay();
  const workoutId = weekData.schedule[dayOfWeek];
  return workoutId || null;
};
