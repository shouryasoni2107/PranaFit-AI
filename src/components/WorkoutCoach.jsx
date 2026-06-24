import React, { useState, useEffect } from 'react';
import { EXERCISE_LIBRARY } from '../data/mockData';

export default function WorkoutCoach({ profile, dailyLog, onLogWorkout, showToast }) {
  const [selectedExercise, setSelectedExercise] = useState(null);
  
  // Player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(45);
  const [workoutPhase, setWorkoutPhase] = useState('work'); // 'work' or 'rest'
  const [voiceLog, setVoiceLog] = useState([]);
  
  // Voice chat in player
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState('');

  // 1. Generate customized workout program based on goal & injuries
  const getTodayWorkout = () => {
    const goal = profile.fitnessGoal;
    const level = profile.fitnessLevel;
    const hasKneeInjury = (profile.injuries || []).includes('knee');
    const hasBackInjury = (profile.injuries || []).includes('back');
    const hasShoulderInjury = (profile.injuries || []).includes('shoulder');

    let title = "Daily Maintenance Strength";
    let list = [];

    if (goal === 'bulking') {
      title = `Hypertrophy Muscle Builder (${level})`;
      // Load strength exercises
      list = EXERCISE_LIBRARY.filter(ex => ex.category === 'Strength');
    } else if (goal === 'cutting') {
      title = `Metabolic Fat-Burn Engine (${level})`;
      // Load HIIT and Cardio
      list = EXERCISE_LIBRARY.filter(ex => ex.category === 'HIIT' || ex.category === 'Cardio' || ex.category === 'Strength');
    } else {
      title = `Balanced Core & Mobility (${level})`;
      list = EXERCISE_LIBRARY.filter(ex => ex.category === 'Mobility' || ex.category === 'Recovery' || ex.id === 'ex_plank' || ex.id === 'ex_bodyweight_squats');
    }

    // Safety Filter: Exclude exercises that are restricted for this user's injuries
    const filteredList = list.filter(ex => {
      if (hasKneeInjury && ex.restrictedFor.includes('knee')) return false;
      if (hasBackInjury && ex.restrictedFor.includes('back')) return false;
      if (hasShoulderInjury && ex.restrictedFor.includes('shoulder')) return false;
      return true;
    });

    // Make sure we have at least 4 exercises
    if (filteredList.length < 4) {
      // Add safe fallbacks
      const safeFallbacks = EXERCISE_LIBRARY.filter(ex => 
        ex.restrictedFor.length === 0 && !filteredList.find(f => f.id === ex.id)
      );
      filteredList.push(...safeFallbacks.slice(0, 4 - filteredList.length));
    }

    return { title, exercises: filteredList.slice(0, 5) };
  };

  const todayWorkout = getTodayWorkout();
  const activeExercise = todayWorkout.exercises[currentExerciseIndex];

  // Active workout timer simulation
  useEffect(() => {
    let timer = null;
    if (isPlaying) {
      timer = setInterval(() => {
        setSecondsRemaining(prev => {
          if (prev <= 1) {
            // Toggle phases
            if (workoutPhase === 'work') {
              setWorkoutPhase('rest');
              addVoiceCue("🔉 Aria: Great job! Take a 15-second rest. Shake it out.");
              return 15;
            } else {
              // Move to next exercise if available
              if (currentExerciseIndex < todayWorkout.exercises.length - 1) {
                setCurrentExerciseIndex(prevIndex => prevIndex + 1);
                setWorkoutPhase('work');
                addVoiceCue(`🔉 Aria: Next up, ${todayWorkout.exercises[currentExerciseIndex + 1].name}. Let's go! Keep form in mind.`);
                return 45;
              } else {
                // Workout Completed!
                setIsPlaying(false);
                onLogWorkout(todayWorkout.title);
                addVoiceCue("🏆 Aria: Outstanding! Workout complete. Your stats have been logged to the dashboard. Hydrate and recover well.");
                return 0;
              }
            }
          }
          
          // Custom micro-warnings
          if (workoutPhase === 'work') {
            if (prev === 30) {
              addVoiceCue("🔉 Aria: Halfway there. Keep your back straight and core tight!");
            } else if (prev === 10) {
              addVoiceCue("🔉 Aria: Last 10 seconds! Dig deep.");
            }
          }
          
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPlaying, workoutPhase, currentExerciseIndex, todayWorkout]);

  const addVoiceCue = (cue) => {
    setVoiceLog(prev => [cue, ...prev].slice(0, 8));
  };

  const startPlayer = () => {
    setIsPlaying(true);
    setCurrentExerciseIndex(0);
    setWorkoutPhase('work');
    setSecondsRemaining(45);
    setVoiceLog([]);
    addVoiceCue(`🔉 Aria: Welcome! Today we are doing the ${todayWorkout.title}. First exercise is ${todayWorkout.exercises[0].name}. Prepare yourself!`);
  };

  const handleVoiceCommand = (command) => {
    if (command === 'pause') {
      setIsPlaying(false);
      addVoiceCue("🔉 Aria: Paused workout. Ready when you are.");
    } else if (command === 'resume') {
      setIsPlaying(true);
      addVoiceCue("🔉 Aria: Resuming. Let's get back to work!");
    } else if (command === 'next') {
      if (currentExerciseIndex < todayWorkout.exercises.length - 1) {
        setCurrentExerciseIndex(prev => prev + 1);
        setWorkoutPhase('work');
        setSecondsRemaining(45);
        addVoiceCue(`🔉 Aria: Skipping ahead. Starting ${todayWorkout.exercises[currentExerciseIndex + 1].name} now.`);
      } else {
        setIsPlaying(false);
        onLogWorkout(todayWorkout.title);
        addVoiceCue("🏆 Aria: Completed early. Good effort! Logging workout now.");
      }
    } else if (command === 'repeat') {
      addVoiceCue(`🔉 Aria: Repeating. Exercise: ${activeExercise.name}. Focus on: ${activeExercise.instructions[0]}`);
    }
  };

  const askVoiceCoach = (e) => {
    e.preventDefault();
    if (!query) return;

    let ans = "";
    const lowerQ = query.toLowerCase();

    if (lowerQ.includes('squat') && (profile.injuries || []).includes('knee')) {
      ans = "Since you have knee sensitivity, try shallow bodyweight squats (above 90 degrees) or swap them for Glute Bridges to strengthen your glutes without joint strain.";
    } else if (lowerQ.includes('knee') || lowerQ.includes('pain')) {
      ans = "Listen to your body. Avoid high impact movements. If today's exercise hurts, press 'Next' or do a simple stretch like Cat-Cow instead.";
    } else if (lowerQ.includes('how many') || lowerQ.includes('duration')) {
      ans = `We have ${todayWorkout.exercises.length - currentExerciseIndex} exercises remaining. Each work set is 45 seconds long.`;
    } else {
      ans = "Keep a steady breathing rhythm. Inhale as you lower, exhale as you exert force. You're doing great!";
    }

    setResponse(ans);
    addVoiceCue(`💬 User: ${query}`);
    addVoiceCue(`🔉 Aria: ${ans}`);
    setQuery('');
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {/* Page Header */}
      <div className="page-section-header">
        <h2>💪 AI Workout Coach</h2>
        <p>Personalized daily workouts with voice-guided coaching, form tips &amp; injury-safe filtering.</p>
      </div>

      {/* Safety Alert Banner */}
      {(profile.injuries || []).length > 0 && (
        <div style={{ background: 'rgba(255, 23, 68, 0.1)', border: '1px solid var(--danger)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginBottom: '1.5rem', fontSize: '0.9rem', color: 'white' }}>
          <strong>⚠️ Active Safety Filter:</strong> Custom routines are filtered for your active limitations: 
          <span style={{ color: 'var(--primary)', textTransform: 'capitalize', marginLeft: '0.25rem' }}>
            {profile.injuries.join(', ')} pain
          </span>. 
          High impact movements and stressors are omitted automatically.
        </div>
      )}

      {!isPlaying ? (
        <div className="dashboard-grid">
          {/* Left Side: Workout overview */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="card card-primary">
              <h2 style={{ marginBottom: '0.25rem' }}>{todayWorkout.title}</h2>
              <p style={{ fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                Duration: <strong>{todayWorkout.exercises.length * 2} mins</strong> | Location: <strong>{profile.workoutLocation}</strong>
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {todayWorkout.exercises.map((ex, index) => (
                  <div
                    key={ex.id}
                    className={`list-item-hover ${selectedExercise?.id === ex.id ? 'pulse-primary' : ''}`}
                    onClick={() => setSelectedExercise(ex)}
                    style={{ cursor: 'pointer', borderColor: selectedExercise?.id === ex.id ? 'var(--primary)' : 'transparent' }}
                  >
                    <div>
                      <strong style={{ fontSize: '0.95rem' }}>{index + 1}. {ex.name}</strong>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {ex.category} • {ex.equipment} • {ex.difficulty}
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.05)' }}>
                        {ex.muscleGroups.slice(0,2).join(', ')}
                      </span>
                      <span style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>›</span>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: '1.75rem' }}>
                <button className="btn btn-primary btn-block" onClick={startPlayer}>
                  ▶️ Start Active Voice Coach
                </button>
              </div>
            </div>
          </div>

          {/* Right Side: Exercise details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {selectedExercise ? (
              <div className="card">
                <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '0.5rem' }}>{selectedExercise.name}</h3>
                
                {selectedExercise.videoUrl && (
                  <div style={{ width: '100%', borderRadius: 'var(--radius-sm)', overflow: 'hidden', margin: '1rem 0', background: 'black', position: 'relative', height: '180px' }}>
                    <video
                      src={selectedExercise.videoUrl}
                      controls
                      autoPlay
                      muted
                      loop
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                )}

                <div style={{ marginBottom: '1rem' }}>
                  <div className="form-label" style={{ fontWeight: '700' }}>Instructions</div>
                  <ol style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
                    {selectedExercise.instructions.map((inst, i) => (
                      <li key={i} style={{ marginBottom: '0.25rem' }}>{inst}</li>
                    ))}
                  </ol>
                </div>

                <div style={{ marginBottom: '1rem' }}>
                  <div className="form-label" style={{ fontWeight: '700', color: 'var(--warning)' }}>Common Mistakes</div>
                  <ul style={{ paddingLeft: '1.2rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                    {selectedExercise.commonMistakes.map((mis, i) => (
                      <li key={i} style={{ marginBottom: '0.25rem' }}>{mis}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ padding: '0.75rem', backgroundColor: 'rgba(255,94,58,0.06)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(255,94,58,0.15)', fontSize: '0.8rem' }}>
                  <strong style={{ color: 'var(--primary)' }}>Coach Warning:</strong> {selectedExercise.injuryWarnings}
                </div>
              </div>
            ) : (
              <div className="card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', minHeight: '300px', textAlign: 'center', color: 'var(--text-muted)' }}>
                <div>
                  <span style={{ fontSize: '3rem' }}>🧘</span>
                  <div style={{ marginTop: '1rem' }}>Select an exercise from the list to view tutorials, safety warnings, and form mistakes.</div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Hands-Free Voice Player Interface */
        <div className="card card-primary" style={{ padding: '2.5rem', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem', marginBottom: '2rem' }}>
            <div>
              <span className="badge" style={{ backgroundColor: 'var(--primary)', color: 'white', marginBottom: '0.25rem' }}>
                ACTIVE WORKOUT: {workoutPhase.toUpperCase()} PHASE
              </span>
              <h2 style={{ margin: 0 }}>{activeExercise.name}</h2>
            </div>
            <button className="btn btn-ghost" onClick={() => setIsPlaying(false)} style={{ padding: '0.4rem 1rem', borderColor: 'var(--danger)', color: 'var(--danger)' }}>
              Exit Player
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2.5rem' }}>
            {/* Left Column: Timers & Buttons */}
            <div style={{ textAlign: 'center' }}>
              <div style={{ width: '160px', height: '160px', borderRadius: '50%', border: '4px solid var(--secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', margin: '0 auto 2rem' }}>
                <div style={{ fontSize: '3.5rem', fontWeight: '800', fontFamily: 'var(--font-display)', color: 'var(--secondary)' }}>
                  {secondsRemaining}s
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>
                  {workoutPhase === 'work' ? 'Keep Going' : 'Resting'}
                </div>
              </div>

              {/* Progress bar */}
              <div className="metric-bar" style={{ height: '10px', marginBottom: '2rem' }}>
                <div 
                  className="metric-fill" 
                  style={{ 
                    width: `${(secondsRemaining / (workoutPhase === 'work' ? 45 : 15)) * 100}%`,
                    backgroundColor: workoutPhase === 'work' ? 'var(--primary)' : 'var(--success)'
                  }} 
                />
              </div>

              {/* Simulator Voice Commands */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div className="form-label" style={{ marginBottom: '0.5rem' }}>Simulate Voice Commands (Hands-Free)</div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <button className="btn btn-ghost" onClick={() => handleVoiceCommand(isPlaying ? 'pause' : 'resume')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                    {isPlaying ? '🎙️ "Pause"' : '🎙️ "Resume"'}
                  </button>
                  <button className="btn btn-ghost" onClick={() => handleVoiceCommand('next')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                    🎙️ "Next"
                  </button>
                  <button className="btn btn-ghost" onClick={() => handleVoiceCommand('repeat')} style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                    🎙️ "Repeat"
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Audio Assistant Logs */}
            <div style={{ display: 'flex', flexDirection: 'column', height: '320px', border: '1px solid var(--border-color)', borderRadius: 'var(--radius-sm)', padding: '1rem', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--secondary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                🎙️ Aria's Real-time Audio Guidance
              </div>
              
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem', paddingRight: '0.25rem' }}>
                {voiceLog.map((log, i) => (
                  <div key={i} style={{ opacity: i === 0 ? 1 : 0.6, color: log.startsWith('🔉') ? 'var(--text-primary)' : 'var(--secondary)', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '0.25rem' }}>
                    {log}
                  </div>
                ))}
              </div>

              <form onSubmit={askVoiceCoach} style={{ display: 'flex', gap: '0.35rem', marginTop: '0.75rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.5rem' }}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Ask Coach: 'Can I do this with knee pain?'"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
                />
                <button className="btn btn-primary" type="submit" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
                  Ask
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
