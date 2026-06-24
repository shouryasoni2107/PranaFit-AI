import React, { useState, useEffect } from 'react';

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const DEFAULT_SCHEDULES = {
  bulking: [
    { day: 'Monday', title: 'Hypertrophy Push Day', type: 'Strength', duration: '45 mins', equipment: 'Dumbbells & Bench', completed: false },
    { day: 'Tuesday', title: 'Hypertrophy Pull Day', type: 'Strength', duration: '45 mins', equipment: 'Dumbbells & Pullups', completed: false },
    { day: 'Wednesday', title: 'Active Recovery & Yoga', type: 'Recovery', duration: '20 mins', equipment: 'Mat', completed: false },
    { day: 'Thursday', title: 'Hypertrophy Legs Day', type: 'Strength', duration: '50 mins', equipment: 'Barbell & Dumbbells', completed: false },
    { day: 'Friday', title: 'Hypertrophy Upper Body', type: 'Strength', duration: '45 mins', equipment: 'Dumbbells', completed: false },
    { day: 'Saturday', title: 'Cardio Endurance & Core', type: 'Cardio', duration: '30 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Sunday', title: 'Deep Rest & Meditation', type: 'Rest', duration: '0 mins', equipment: 'None', completed: false }
  ],
  cutting: [
    { day: 'Monday', title: 'Metabolic HIIT Circuit', type: 'HIIT', duration: '30 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Tuesday', title: 'Cardio Endurance Run', type: 'Cardio', duration: '40 mins', equipment: 'Outdoor / Treadmill', completed: false },
    { day: 'Wednesday', title: 'Core Stability & Mobility', type: 'Mobility', duration: '20 mins', equipment: 'Mat', completed: false },
    { day: 'Thursday', title: 'Lower Body Plyometrics', type: 'HIIT', duration: '35 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Friday', title: 'Upper Body Tone & Burn', type: 'Strength', duration: '40 mins', equipment: 'Dumbbells', completed: false },
    { day: 'Saturday', title: 'Full Body HIIT Sweat', type: 'HIIT', duration: '30 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Sunday', title: 'Rest & Stretching', type: 'Rest', duration: '0 mins', equipment: 'None', completed: false }
  ],
  maintenance: [
    { day: 'Monday', title: 'Full Body Functional Strength', type: 'Strength', duration: '40 mins', equipment: 'Dumbbells', completed: false },
    { day: 'Tuesday', title: 'Steady State Cardio (Run/Cycle)', type: 'Cardio', duration: '35 mins', equipment: 'Outdoor', completed: false },
    { day: 'Wednesday', title: 'Rest & Deep Stretch', type: 'Recovery', duration: '15 mins', equipment: 'Mat', completed: false },
    { day: 'Thursday', title: 'Core Focus & Pilates', type: 'Strength', duration: '30 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Friday', title: 'Functional Calisthenics', type: 'Strength', duration: '40 mins', equipment: 'Bodyweight', completed: false },
    { day: 'Saturday', title: 'Outdoor Walk / Light Jog', type: 'Cardio', duration: '45 mins', equipment: 'None', completed: false },
    { day: 'Sunday', title: 'Rest & Yoga', type: 'Recovery', duration: '20 mins', equipment: 'Mat', completed: false }
  ]
};

export default function WeeklyPlanner({ profile, dailyLog, onLogWorkout, showToast }) {
  const [schedule, setSchedule] = useState([]);
  const [adaptationAlert, setAdaptationAlert] = useState(null);

  // Initialize schedule based on user goal
  useEffect(() => {
    const goal = profile.fitnessGoal || 'maintenance';
    const baseSchedule = DEFAULT_SCHEDULES[goal] || DEFAULT_SCHEDULES.maintenance;
    
    // Merge with today's completed workouts if any
    const updated = baseSchedule.map(item => {
      const isCompleted = dailyLog.workoutsCompleted.some(w => w.name.includes(item.title) || w.name === item.title);
      return { ...item, completed: isCompleted };
    });
    
    setSchedule(updated);
  }, [profile.fitnessGoal, dailyLog.workoutsCompleted]);

  // Adaptive Planning Actions
  const handleShiftDays = () => {
    // Shifts all workouts forward by 1 day, making today a Rest Day
    setSchedule(prev => {
      const shifted = prev.map((item, index) => {
        // Shift title and details down by 1 index
        const prevIndex = (index - 1 + 7) % 7;
        const sourceData = prev[prevIndex];
        return {
          ...item,
          title: sourceData.title,
          type: sourceData.type,
          duration: sourceData.duration,
          equipment: sourceData.equipment,
          completed: sourceData.completed
        };
      });
      return shifted;
    });

    setAdaptationAlert({
      type: 'shift',
      message: '🔄 Schedule Shifted: Missed workout shifted forward. Today has been converted to a Recovery/Rest Day to prevent overtraining.'
    });
  };

  const handleReduceVolume = () => {
    // Scales down all durations and changes titles to "Light Load"
    setSchedule(prev => {
      return prev.map(item => {
        if (item.type === 'Rest') return item;
        const baseDur = parseInt(item.duration) || 0;
        const reducedDur = Math.round(baseDur * 0.7);
        return {
          ...item,
          title: item.title.includes('Light') ? item.title : `Light ${item.title}`,
          duration: `${reducedDur} mins`
        };
      });
    });

    setAdaptationAlert({
      type: 'reduce',
      message: '⚡ Volume Adjusted: Daily workout volume and intensities decreased by 30% for active recovery.'
    });
  };

  const handleSkipWorkout = () => {
    // Marks today's workout as "Skipped" and replaces it with light stretching
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
    const adjustedIndex = todayIndex === 0 ? 6 : todayIndex - 1; // Map to Monday=0...Sunday=6

    setSchedule(prev => {
      return prev.map((item, index) => {
        if (index === adjustedIndex) {
          return {
            ...item,
            title: 'Skipped - Light Stretch',
            type: 'Recovery',
            duration: '10 mins',
            equipment: 'None'
          };
        }
        return item;
      });
    });

    setAdaptationAlert({
      type: 'skip',
      message: '🧘 Workout Skipped: Today\'s session removed. Substituted with a 10-minute restorative stretch. Standard schedule resumes tomorrow.'
    });
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {/* Page Header */}
      <div className="page-section-header">
        <h2>📅 Weekly Planner</h2>
        <p>Your AI-optimized 7-day training split. Use adaptive controls to adjust based on life events.</p>
      </div>

      {/* Adaptation Banner */}
      {adaptationAlert && (
        <div style={{ 
          background: 'rgba(0, 242, 254, 0.08)', 
          border: '1px solid var(--secondary)', 
          padding: '1rem', 
          borderRadius: 'var(--radius-sm)', 
          marginBottom: '1.5rem', 
          fontSize: '0.9rem', 
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <strong>Adaptive Coach Engine:</strong> {adaptationAlert.message}
          </div>
          <button 
            onClick={() => setAdaptationAlert(null)}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.1rem' }}
          >
            ×
          </button>
        </div>
      )}

      <div className="dashboard-grid" style={{ gridTemplateColumns: '1fr' }}>
        {/* Weekly Cards view */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem' }}>Weekly Schedule Planner</h2>
              <p style={{ fontSize: '0.85rem' }}>Track your weekly training split, optimized by AI coach.</p>
            </div>
            
            {/* Missed Workouts Controls */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button className="btn btn-ghost" onClick={handleShiftDays} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} title="Shift all workouts forward by 1 day">
                🔄 Shift Day
              </button>
              <button className="btn btn-ghost" onClick={handleReduceVolume} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} title="Reduce set volume by 30% for recovery">
                ⚡ Reduce Vol
              </button>
              <button className="btn btn-ghost" onClick={handleSkipWorkout} style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }} title="Skip today's workout safely">
                🧘 Skip Today
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {schedule.map((item, index) => {
              const todayIndex = new Date().getDay();
              const adjustedTodayIndex = todayIndex === 0 ? 6 : todayIndex - 1;
              const isToday = index === adjustedTodayIndex;

              return (
                <div 
                  key={index} 
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem 1.5rem',
                    borderRadius: 'var(--radius-sm)',
                    background: isToday ? 'rgba(255, 94, 58, 0.05)' : 'rgba(255,255,255,0.02)',
                    border: isToday ? '1px solid var(--primary)' : '1px solid var(--border-color)',
                    opacity: item.completed ? 0.75 : 1
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ width: '100px' }}>
                      <div style={{ fontWeight: '800', fontSize: '0.9rem', color: isToday ? 'var(--primary)' : 'var(--text-secondary)' }}>
                        {item.day}
                        {isToday && <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--primary)', textTransform: 'uppercase' }}>Today</span>}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontWeight: '700', fontSize: '1rem', textDecoration: item.completed ? 'line-through' : 'none' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {item.type} • {item.duration} • {item.equipment}
                      </div>
                    </div>
                  </div>

                  <div>
                    {item.completed ? (
                      <span className="badge" style={{ backgroundColor: 'rgba(0, 230, 118, 0.15)', color: 'var(--success)' }}>
                        ✓ Completed
                      </span>
                    ) : item.type === 'Rest' ? (
                      <span className="badge" style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', color: 'var(--text-secondary)' }}>
                        💤 Recovery
                      </span>
                    ) : (
                      <button 
                        className="btn btn-ghost" 
                        onClick={() => onLogWorkout(item.title)}
                        style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', borderColor: isToday ? 'var(--primary)' : 'var(--border-color)' }}
                      >
                        Log Done
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
