import React, { useState, useEffect } from 'react';

export default function Dashboard({ profile, dailyLog, onLogWater, onLogWeight, activeWorkouts, showToast }) {
  const [wearableData, setWearableData] = useState({
    steps: 6842,
    heartRate: 72,
    caloriesBurned: 320,
    activeMinutes: 45,
    sleep: 7.5,
    isSyncing: false
  });

  const [aiInsight, setAiInsight] = useState(
    "Your resting Heart Rate (72 bpm) and sleep quality are stable. Recommendation: Stick to today's planned intensity."
  );

  const [weightInput, setWeightInput] = useState('');
  const [showWeightModal, setShowWeightModal] = useState(false);

  // BMI Calculation
  const bmi = parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2);
  const bmiDisplay = bmi.toFixed(1);
  const bmiCategory = bmi < 18.5 ? { label: 'Underweight', color: 'var(--secondary)' }
    : bmi < 25 ? { label: 'Normal', color: 'var(--success)' }
    : bmi < 30 ? { label: 'Overweight', color: 'var(--warning)' }
    : { label: 'Obese', color: 'var(--danger)' };

  // TDEE / Calorie Math
  const calorieTarget = profile.calorieTarget;
  const foodCalories = dailyLog.meals.reduce((sum, m) => sum + m.calories, 0);
  const workoutCalories = dailyLog.workoutsCompleted.length * 150 + wearableData.caloriesBurned;
  const remainingCalories = Math.max(0, calorieTarget - foodCalories + workoutCalories);

  // Calorie zone
  const caloriePct = foodCalories / calorieTarget;
  const calorieZone = caloriePct < 0.5 ? 'under' : caloriePct <= 1.05 ? 'optimal' : 'over';
  const calorieZoneLabel = caloriePct < 0.5 ? 'Under Target' : caloriePct <= 1.05 ? 'On Track ✓' : 'Over Target';

  // Macros
  const proteinTarget = profile.proteinTarget;
  const proteinLogged = dailyLog.meals.reduce((sum, m) => sum + m.protein, 0);
  const carbsTarget = profile.carbsTarget;
  const carbsLogged = dailyLog.meals.reduce((sum, m) => sum + m.carbs, 0);
  const fatTarget = profile.fatTarget;
  const fatLogged = dailyLog.meals.reduce((sum, m) => sum + m.fat, 0);

  // Progress ring math
  const strokeDash = 2 * Math.PI * 60;
  const foodPct = foodCalories / calorieTarget;
  const strokeOffset = strokeDash * (1 - Math.min(foodPct, 1));

  // Sync animation
  const handleSync = () => {
    setWearableData(prev => ({ ...prev, isSyncing: true }));
    setTimeout(() => {
      const extraSteps = Math.floor(Math.random() * 800) + 200;
      const extraCal = Math.floor(extraSteps * 0.04);
      setWearableData(prev => {
        const newSteps = prev.steps + extraSteps;
        const newCal = prev.caloriesBurned + extraCal;
        const newHR = Math.floor(Math.random() * 10) + 68;

        let newInsight = '';
        if (newSteps > 8000) {
          newInsight = `Great job! You passed 8,000 steps. Heart rate variability is optimal. Workout load adjusted +5% for progressive overload.`;
        } else {
          newInsight = `Synced ${extraSteps} new steps. Active minutes updated to ${prev.activeMinutes + 5} mins. Keep going!`;
        }
        setAiInsight(newInsight);

        return {
          ...prev,
          steps: newSteps,
          caloriesBurned: newCal,
          heartRate: newHR,
          activeMinutes: prev.activeMinutes + 5,
          isSyncing: false
        };
      });
      if (showToast) showToast('Wearable synced successfully!', 'success', '🔄');
    }, 1500);
  };

  const saveWeight = () => {
    const wt = parseFloat(weightInput);
    if (wt > 30 && wt < 250) {
      onLogWeight(wt);
      setShowWeightModal(false);
      setWeightInput('');
    }
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {/* Page Header */}
      <div className="page-section-header">
        <h2>📊 Dashboard</h2>
        <p>Track your daily nutrition, activity, and progress at a glance.</p>
      </div>

      {/* Body Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem', marginBottom: '1.75rem' }}>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: bmiCategory.color }}>{bmiDisplay}</div>
          <div className="stat-card-label">BMI</div>
          <div className="stat-card-sub" style={{ color: bmiCategory.color }}>{bmiCategory.label}</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value">{profile.weight}<span style={{ fontSize: '1rem', fontWeight: '400' }}>kg</span></div>
          <div className="stat-card-label">Weight</div>
          <div className="stat-card-sub">{profile.height}cm tall</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--primary)' }}>{calorieTarget}</div>
          <div className="stat-card-label">Daily Target</div>
          <div className="stat-card-sub">kcal goal</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--secondary)' }}>{profile.tdee || calorieTarget}</div>
          <div className="stat-card-label">TDEE</div>
          <div className="stat-card-sub">maintenance kcal</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: 'var(--success)' }}>{dailyLog.workoutStreak}🔥</div>
          <div className="stat-card-label">Streak</div>
          <div className="stat-card-sub">days in a row</div>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Main Log Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Calorie Card */}
          <div className="card card-primary" style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
            <div className="progress-ring-container">
              <svg className="progress-ring-svg" width="150" height="150">
                <circle className="progress-ring-circle progress-ring-circle-bg" cx="75" cy="75" r="60" />
                <circle
                  className="progress-ring-circle progress-ring-circle-val"
                  cx="75" cy="75" r="60"
                  stroke={caloriePct > 1.05 ? '#ff1744' : 'url(#primaryGrad)'}
                  strokeDasharray={strokeDash}
                  strokeDashoffset={strokeOffset}
                />
                <defs>
                  <linearGradient id="primaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ff5e3a" />
                    <stop offset="100%" stopColor="#ff2a6d" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="progress-ring-text">
                <span className="progress-ring-num">{foodCalories}</span>
                <span className="progress-ring-label">Kcal Eaten</span>
              </div>
            </div>

            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem', flexWrap: 'wrap' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', margin: 0 }}>Daily Calories</h3>
                <span className={`calorie-zone ${calorieZone}`}>{calorieZoneLabel}</span>
              </div>
              <p style={{ fontSize: '0.88rem', marginBottom: '1rem', color: 'var(--text-secondary)', textTransform: 'capitalize' }}>
                Goal: <strong style={{ color: 'var(--primary)' }}>{profile.fitnessGoal}</strong> &nbsp;|&nbsp; {profile.fitnessLevel}
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Target:</span>
                  <strong>{calorieTarget} kcal</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Active Burn:</span>
                  <strong style={{ color: 'var(--secondary)' }}>+{workoutCalories} kcal</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Remaining:</span>
                  <strong style={{ fontSize: '1.1rem', color: remainingCalories > 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {remainingCalories} kcal
                  </strong>
                </div>
              </div>
            </div>
          </div>

          {/* Macros Card */}
          <div className="card card-secondary">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.25rem' }}>Nutrient Breakdown</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>Daily macronutrient targets vs. logged</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Protein */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="macro-dot" style={{ background: '#ff5e3a' }} />
                    Protein
                  </span>
                  <span>
                    <strong>{proteinLogged.toFixed(1)}g</strong>
                    <span style={{ color: 'var(--text-muted' }}> / {proteinTarget}g</span>
                  </span>
                </div>
                <div className="metric-bar">
                  <div className="metric-fill" style={{ width: `${Math.min(100, (proteinLogged / proteinTarget) * 100)}%`, backgroundColor: '#ff5e3a' }} />
                </div>
              </div>
              {/* Carbs */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="macro-dot" style={{ background: '#00f2fe' }} />
                    Carbohydrates
                  </span>
                  <span>
                    <strong>{carbsLogged.toFixed(1)}g</strong>
                    <span style={{ color: 'var(--text-muted)' }}> / {carbsTarget}g</span>
                  </span>
                </div>
                <div className="metric-bar">
                  <div className="metric-fill" style={{ width: `${Math.min(100, (carbsLogged / carbsTarget) * 100)}%`, backgroundColor: '#00f2fe' }} />
                </div>
              </div>
              {/* Fats */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '0.35rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span className="macro-dot" style={{ background: '#9d4edd' }} />
                    Fats
                  </span>
                  <span>
                    <strong>{fatLogged.toFixed(1)}g</strong>
                    <span style={{ color: 'var(--text-muted)' }}> / {fatTarget}g</span>
                  </span>
                </div>
                <div className="metric-bar">
                  <div className="metric-fill" style={{ width: `${Math.min(100, (fatLogged / fatTarget) * 100)}%`, backgroundColor: '#9d4edd' }} />
                </div>
              </div>
            </div>

            {/* Macro summary chips */}
            {dailyLog.meals.length > 0 && (
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{dailyLog.meals.length} item{dailyLog.meals.length !== 1 ? 's' : ''} logged today</span>
              </div>
            )}
          </div>

          {/* Quick Trackers */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Quick Logging</h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {/* Water */}
              <div style={{ flex: 1, minWidth: '140px', background: 'rgba(0, 242, 254, 0.04)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(0, 242, 254, 0.15)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>💧</div>
                <div style={{ fontSize: '1.15rem', fontWeight: '700' }}>{dailyLog.waterIntake} / 12</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>cups today</div>
                <div className="metric-bar" style={{ marginBottom: '0.75rem', marginTop: 0 }}>
                  <div className="metric-fill" style={{ width: `${Math.min(100, (dailyLog.waterIntake / 12) * 100)}%`, backgroundColor: 'var(--secondary)' }} />
                </div>
                <button
                  className="btn btn-secondary"
                  onClick={onLogWater}
                  style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', color: '#08090d' }}
                >
                  + Add Cup
                </button>
              </div>

              {/* Weight */}
              <div style={{ flex: 1, minWidth: '140px', background: 'rgba(255, 255, 255, 0.02)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>⚖️</div>
                <div style={{ fontSize: '1.15rem', fontWeight: '700' }}>{dailyLog.currentWeight || profile.weight}<span style={{ fontSize: '0.8rem', fontWeight: '400' }}> kg</span></div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>current weight</div>
                <div style={{ height: '8px', marginBottom: '0.75rem' }} />
                <button
                  className="btn btn-ghost"
                  onClick={() => setShowWeightModal(true)}
                  style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}
                >
                  Update
                </button>
              </div>

              {/* Workout Status */}
              <div style={{ flex: 1, minWidth: '140px', background: 'rgba(255, 94, 58, 0.04)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255, 94, 58, 0.15)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.75rem', marginBottom: '0.25rem' }}>🏃</div>
                <div style={{ fontSize: '1.15rem', fontWeight: '700' }}>{activeWorkouts.length}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>workout{activeWorkouts.length !== 1 ? 's' : ''} done today</div>
                <div style={{ height: '8px', marginBottom: '0.75rem' }} />
                <div style={{ fontSize: '0.8rem', color: activeWorkouts.length > 0 ? 'var(--success)' : 'var(--text-muted)' }}>
                  {activeWorkouts.length > 0 ? '✓ Goal met!' : 'Log a workout'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Wearables Panel */}
          <div className="card card-tertiary">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontFamily: 'var(--font-display)' }}>Wearable Devices</h3>
              <button
                className="btn btn-ghost"
                onClick={handleSync}
                disabled={wearableData.isSyncing}
                style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
              >
                {wearableData.isSyncing ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <span className="shimmer" style={{ display: 'inline-block', width: '50px', height: '12px', borderRadius: '4px' }} />
                  </span>
                ) : 'Sync Now 🔄'}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {[
                { label: '👟 Steps', value: wearableData.steps.toLocaleString(), color: 'var(--text-primary)', sub: wearableData.steps >= 8000 ? '🎯 Goal reached!' : `${8000 - wearableData.steps} more to goal` },
                { label: '❤️ Heart Rate', value: `${wearableData.heartRate} bpm`, color: 'var(--primary)' },
                { label: '⚡ Active Minutes', value: `${wearableData.activeMinutes} mins`, color: 'var(--secondary)' },
                { label: '🔥 Calories Burned', value: `${wearableData.caloriesBurned} kcal`, color: 'var(--warning)' },
                { label: '💤 Sleep Duration', value: `${wearableData.sleep} hrs`, color: wearableData.sleep >= 7 ? 'var(--success)' : 'var(--warning)' },
              ].map(row => (
                <div key={row.label} className="list-item-hover" style={{ padding: '0.65rem 1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.88rem' }}>{row.label}</div>
                    {row.sub && <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{row.sub}</div>}
                  </div>
                  <strong style={{ color: row.color, fontSize: '0.92rem' }}>{row.value}</strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '1.25rem', padding: '1rem', backgroundColor: 'rgba(157, 78, 221, 0.08)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(157, 78, 221, 0.2)' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: '700', textTransform: 'uppercase', color: '#9d4edd', marginBottom: '0.4rem' }}>🧠 AI Recovery Insight</div>
              <div style={{ fontSize: '0.83rem', lineHeight: '1.5', color: 'var(--text-primary)' }}>
                {aiInsight}
              </div>
            </div>
          </div>

          {/* Streaks & Accomplishments */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Streaks &amp; Badges</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255, 94, 58, 0.05)', padding: '0.9rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,94,58,0.15)', marginBottom: '1rem' }}>
              <div style={{ fontSize: '2.25rem' }}>🔥</div>
              <div>
                <div style={{ fontSize: '1.1rem', fontWeight: '800', fontFamily: 'var(--font-display)' }}>{dailyLog.workoutStreak} Day Streak</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Log daily workouts to keep it alive!</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(45px, 1fr))', gap: '0.5rem' }}>
              {[
                { icon: '💧', title: 'Hydration Champion', earned: dailyLog.waterIntake >= 8 },
                { icon: '🏃', title: 'First Step Done', earned: true },
                { icon: '💪', title: 'Workout Completed', earned: dailyLog.workoutsCompleted.length > 0 },
                { icon: '🥗', title: 'Meal Tracker', earned: dailyLog.meals.length >= 3 },
                { icon: '🔥', title: '3+ Day Streak', earned: dailyLog.workoutStreak >= 3 },
                { icon: '⚖️', title: 'Weight Logger', earned: !!dailyLog.currentWeight },
              ].map(badge => (
                <div
                  key={badge.icon}
                  title={`${badge.title}${badge.earned ? ' — Earned!' : ' — Not earned yet'}`}
                  style={{
                    fontSize: '1.5rem',
                    background: badge.earned ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.01)',
                    padding: '0.5rem',
                    borderRadius: '50%',
                    border: badge.earned ? '1px solid rgba(255,255,255,0.15)' : '1px dashed rgba(255,255,255,0.08)',
                    cursor: 'help',
                    textAlign: 'center',
                    opacity: badge.earned ? 1 : 0.35,
                    filter: badge.earned ? 'none' : 'grayscale(1)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {badge.icon}
                </div>
              ))}
            </div>
            <p style={{ fontSize: '0.75rem', marginTop: '0.75rem' }}>
              {[
                dailyLog.waterIntake >= 8,
                true,
                dailyLog.workoutsCompleted.length > 0,
                dailyLog.meals.length >= 3,
                dailyLog.workoutStreak >= 3,
                !!dailyLog.currentWeight
              ].filter(Boolean).length} / 6 badges earned
            </p>
          </div>

          {/* Today's Completed Workouts */}
          {activeWorkouts.length > 0 && (
            <div className="card">
              <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>Today&apos;s Workouts</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {activeWorkouts.map(w => (
                  <div key={w.id} className="list-item-hover" style={{ borderColor: 'rgba(0,230,118,0.15)', background: 'rgba(0,230,118,0.04)' }}>
                    <span style={{ fontSize: '0.9rem' }}>💪 {w.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--success)' }}>✓ Done</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Weight Modal */}
      {showWeightModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100 }}>
          <div className="card" style={{ width: '360px', padding: '2rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>⚖️ Log Today's Weight</h3>
            <p style={{ fontSize: '0.85rem', marginBottom: '1.25rem' }}>Current: {dailyLog.currentWeight || profile.weight} kg</p>
            <div className="form-group">
              <label className="form-label">New Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="30"
                max="250"
                className="form-input"
                placeholder="e.g. 70.5"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && saveWeight()}
                autoFocus
              />
            </div>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setShowWeightModal(false)} style={{ padding: '0.5rem 1rem' }}>Cancel</button>
              <button className="btn btn-primary" onClick={saveWeight} style={{ padding: '0.5rem 1.25rem' }}>Save Weight</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
