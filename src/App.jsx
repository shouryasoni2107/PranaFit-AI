import React, { useState, useEffect, useCallback } from 'react';
import Onboarding from './components/Onboarding';
import Dashboard from './components/Dashboard';
import DietPlanner from './components/DietPlanner';
import WorkoutCoach from './components/WorkoutCoach';
import WeeklyPlanner from './components/WeeklyPlanner';
import AIAssistant from './components/AIAssistant';

// ─────────────────────────────────────────────
// Global Toast Manager
// ─────────────────────────────────────────────
function ToastContainer({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} ${t.removing ? 'removing' : ''}`}>
          <span style={{ fontSize: '1.1rem' }}>{t.icon}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [fastingMode, setFastingMode] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  
  // Toast state
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success', icon = '✅') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type, icon, removing: false }]);
    setTimeout(() => {
      setToasts(prev => prev.map(t => t.id === id ? { ...t, removing: true } : t));
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 350);
    }, 2800);
  }, []);

  // Daily Log state
  const [dailyLog, setDailyLog] = useState({
    meals: [],
    workoutsCompleted: [],
    waterIntake: 4,
    currentWeight: null,
    workoutStreak: 3
  });

  // Load from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('pranafit_profile');
    const savedLog = localStorage.getItem('pranafit_daily_log');
    const savedFasting = localStorage.getItem('pranafit_fasting_mode');

    if (savedProfile) {
      setProfile(JSON.parse(savedProfile));
    }
    if (savedLog) {
      setDailyLog(JSON.parse(savedLog));
    }
    if (savedFasting) {
      setFastingMode(JSON.parse(savedFasting));
    }
  }, []);

  // Sync to localStorage
  const saveProfileData = (newProfile) => {
    setProfile(newProfile);
    localStorage.setItem('pranafit_profile', JSON.stringify(newProfile));
  };

  const saveLogData = (newLog) => {
    setDailyLog(newLog);
    localStorage.setItem('pranafit_daily_log', JSON.stringify(newLog));
  };

  const handleCompleteOnboarding = (profileData) => {
    saveProfileData(profileData);
    saveLogData({
      meals: [],
      workoutsCompleted: [],
      waterIntake: 4,
      currentWeight: profileData.weight,
      workoutStreak: 3
    });
    setActiveTab('dashboard');
    showToast('Welcome to PranaFit! Your plan is ready.', 'success', '🎉');
  };

  const handleLogMeal = (mealType, food) => {
    const updatedMeals = [...dailyLog.meals, { ...food, mealType }];
    saveLogData({ ...dailyLog, meals: updatedMeals });
    showToast(`${food.name} added to ${mealType} (${food.calories} kcal)`, 'primary', '🍽️');
  };

  const handleRemoveMeal = (id) => {
    const item = dailyLog.meals.find(m => m.id === id);
    const updatedMeals = dailyLog.meals.filter(item => item.id !== id);
    saveLogData({ ...dailyLog, meals: updatedMeals });
    if (item) showToast(`${item.name} removed from log.`, 'warning', '🗑️');
  };

  const handleLogWorkout = (name) => {
    const alreadyCompleted = dailyLog.workoutsCompleted.find(w => w.name === name);
    if (alreadyCompleted) {
      showToast('Workout already logged for today!', 'info', '✓');
      return;
    }

    const newWorkout = {
      id: 'work_' + Date.now(),
      name,
      timestamp: new Date().toISOString()
    };
    
    saveLogData({
      ...dailyLog,
      workoutsCompleted: [...dailyLog.workoutsCompleted, newWorkout],
      workoutStreak: dailyLog.workoutStreak + 1
    });
    showToast(`"${name}" logged! 🔥 Streak updated.`, 'success', '💪');
  };

  const handleLogWater = () => {
    if (dailyLog.waterIntake >= 20) {
      showToast('Maximum water intake reached!', 'info', '💧');
      return;
    }
    saveLogData({ ...dailyLog, waterIntake: Math.min(20, dailyLog.waterIntake + 1) });
    showToast('1 cup of water logged!', 'info', '💧');
  };

  const handleLogWeight = (weight) => {
    const updatedProfile = { ...profile, weight };
    saveProfileData(updatedProfile);
    saveLogData({ ...dailyLog, currentWeight: weight });
    showToast(`Weight updated to ${weight} kg.`, 'primary', '⚖️');
  };

  const handleToggleFasting = () => {
    const newFasting = !fastingMode;
    setFastingMode(newFasting);
    localStorage.setItem('pranafit_fasting_mode', JSON.stringify(newFasting));
    showToast(
      newFasting ? 'Fasting Mode enabled. Diet adjusted.' : 'Fasting Mode disabled.',
      newFasting ? 'warning' : 'info',
      newFasting ? '🌙' : '☀️'
    );
  };

  const handleResetProfile = () => {
    if (window.confirm("Are you sure you want to reset your profile and all logged data?")) {
      setProfile(null);
      setFastingMode(false);
      setDailyLog({
        meals: [],
        workoutsCompleted: [],
        waterIntake: 4,
        currentWeight: null,
        workoutStreak: 3
      });
      localStorage.removeItem('pranafit_profile');
      localStorage.removeItem('pranafit_daily_log');
      localStorage.removeItem('pranafit_fasting_mode');
      setActiveTab('dashboard');
    }
  };

  const navItems = [
    { tab: 'dashboard', label: 'Dashboard', icon: '📊' },
    { tab: 'coach', label: 'AI Coach', icon: '💪' },
    { tab: 'diet', label: 'Diet Planner', icon: '🥗' },
    { tab: 'planner', label: 'Weekly Planner', icon: '📅' },
    { tab: 'assistant', label: 'Coach Chat', icon: '🤖' },
  ];

  const navigateTo = (tab) => {
    setActiveTab(tab);
    setMobileNavOpen(false);
  };

  // If user hasn't onboarded, force Onboarding Wizard
  if (!profile) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <header className="app-header">
          <a href="#" className="brand">
            <div className="brand-icon">ॐ</div>
            PranaFit AI
          </a>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Indian AI Personal Trainer &amp; Dietitian</span>
        </header>
        <main className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Onboarding onComplete={handleCompleteOnboarding} />
        </main>
        <ToastContainer toasts={toasts} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      {/* Premium Header */}
      <header className="app-header">
        <a href="#" className="brand" onClick={() => setActiveTab('dashboard')}>
          <div className="brand-icon">ॐ</div>
          PranaFit AI
        </a>

        {/* Desktop Nav */}
        <nav className="nav-links">
          {navItems.map(item => (
            <button
              key={item.tab}
              className={`nav-btn ${activeTab === item.tab ? 'active' : ''}`}
              onClick={() => setActiveTab(item.tab)}
            >
              {item.icon} {item.label}
            </button>
          ))}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {/* User chip */}
          <div style={{ fontSize: '0.8rem', textAlign: 'right' }}>
            <div style={{ color: 'white', fontWeight: '600' }}>{profile.gender}, {profile.age}y</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.72rem' }}>{profile.weight}kg • {profile.height}cm</div>
          </div>
          <button
            className="btn btn-ghost"
            onClick={handleResetProfile}
            style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', borderColor: 'rgba(255,23,68,0.3)', color: 'var(--danger)' }}
            title="Reset Profile and start onboarding again"
          >
            Reset
          </button>
          {/* Hamburger for mobile */}
          <button className="hamburger-btn" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation">
            ☰
          </button>
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      <div className={`mobile-nav-overlay ${mobileNavOpen ? 'open' : ''}`} onClick={() => setMobileNavOpen(false)} />
      <div className={`mobile-nav-drawer ${mobileNavOpen ? 'open' : ''}`}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: '700', fontSize: '1.1rem', background: 'var(--primary-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            PranaFit AI
          </span>
          <button
            onClick={() => setMobileNavOpen(false)}
            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.4rem' }}
          >
            ×
          </button>
        </div>
        {navItems.map(item => (
          <button
            key={item.tab}
            className={`mobile-nav-btn ${activeTab === item.tab ? 'active' : ''}`}
            onClick={() => navigateTo(item.tab)}
          >
            <span style={{ fontSize: '1.1rem' }}>{item.icon}</span>
            {item.label}
          </button>
        ))}
        <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
            {profile.gender}, {profile.age} yrs • {profile.weight}kg
          </div>
          <button
            className="btn btn-ghost btn-block"
            onClick={() => { setMobileNavOpen(false); handleResetProfile(); }}
            style={{ fontSize: '0.85rem', borderColor: 'rgba(255,23,68,0.3)', color: 'var(--danger)' }}
          >
            Reset Profile
          </button>
        </div>
      </div>

      {/* Main Container */}
      <main className="container">
        {activeTab === 'dashboard' && (
          <Dashboard
            profile={profile}
            dailyLog={dailyLog}
            onLogWater={handleLogWater}
            onLogWeight={handleLogWeight}
            activeWorkouts={dailyLog.workoutsCompleted}
            showToast={showToast}
          />
        )}

        {activeTab === 'coach' && (
          <WorkoutCoach
            profile={profile}
            dailyLog={dailyLog}
            onLogWorkout={handleLogWorkout}
            showToast={showToast}
          />
        )}

        {activeTab === 'diet' && (
          <DietPlanner
            profile={profile}
            dailyLog={dailyLog}
            onLogMeal={handleLogMeal}
            onRemoveMeal={handleRemoveMeal}
            fastingMode={fastingMode}
            onToggleFastingMode={handleToggleFasting}
            showToast={showToast}
          />
        )}

        {activeTab === 'planner' && (
          <WeeklyPlanner
            profile={profile}
            dailyLog={dailyLog}
            onLogWorkout={handleLogWorkout}
            showToast={showToast}
          />
        )}

        {activeTab === 'assistant' && (
          <div style={{ maxWidth: '750px', margin: '0 auto' }}>
            <AIAssistant
              profile={profile}
              dailyLog={dailyLog}
              onLogMeal={handleLogMeal}
              onLogWorkout={handleLogWorkout}
              inlineMode={true}
              showToast={showToast}
            />
          </div>
        )}
      </main>

      {/* Floating Chatbot Widget (Always accessible except on the chat tab itself) */}
      {activeTab !== 'assistant' && (
        <AIAssistant
          profile={profile}
          dailyLog={dailyLog}
          onLogMeal={handleLogMeal}
          onLogWorkout={handleLogWorkout}
          inlineMode={false}
          showToast={showToast}
        />
      )}

      {/* Premium Footer */}
      <footer style={{ marginTop: 'auto', borderTop: '1px solid var(--border-color)', padding: '1.5rem', textAlign: 'center', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        © 2026 PranaFit AI Fitness Ecosystem. Designed for premium health &amp; Indian nutrition customization.
      </footer>

      {/* Global Toast Layer */}
      <ToastContainer toasts={toasts} />
    </div>
  );
}
