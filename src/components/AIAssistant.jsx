import React, { useState, useEffect, useRef } from 'react';
import { REGIONAL_FOOD_DATABASE } from '../data/mockData';

export default function AIAssistant({ profile, dailyLog, onLogMeal, onLogWorkout, inlineMode = false, showToast }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `Hi! I'm Aria 🤖, your AI Fitness & Diet Coach. Your goal is ${
        profile.fitnessGoal === 'bulking' ? '💪 Muscle Building' :
        profile.fitnessGoal === 'cutting' ? '🔥 Weight Loss' : '⚖️ Fitness Maintenance'
      }. Ask me anything about your workout or diet!`
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const messageEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (messageEndRef.current) {
      messageEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const handleSend = (text) => {
    if (!text.trim()) return;

    // Add User Message
    const userMsg = { id: Date.now(), sender: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsTyping(true);

    // Simulate AI thinking delay + typing indicator
    const thinkTime = 600 + Math.random() * 600;
    setTimeout(() => {
      const responseText = generateAIResponse(text);
      setIsTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, sender: 'bot', text: responseText }]);
    }, thinkTime);
  };

  const handleVoiceToggle = () => {
    if (!isVoiceActive) {
      setIsVoiceActive(true);
      setTimeout(() => {
        setIsVoiceActive(false);
        const voiceCommands = [
          "Suggest a high protein North Indian snack",
          "Can I do squats with knee pain?",
          "Log 2 rotis and yellow dal tadka",
          "Show me my current daily calories"
        ];
        const randomCmd = voiceCommands[Math.floor(Math.random() * voiceCommands.length)];
        handleSend(`🎙️ ${randomCmd}`);
      }, 2500);
    }
  };

  const generateAIResponse = (userText) => {
    const query = userText.toLowerCase().replace('🎙️ ', '').trim();

    // Check if user is logging food via text
    if (query.includes('log') || query.includes('ate') || query.includes('had')) {
      if (query.includes('roti') && (query.includes('dal') || query.includes('tadka'))) {
        const roti = REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_roti');
        const dal = REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_dal_tadka');

        onLogMeal('Lunch', { ...roti, id: roti.id + '_ai_' + Date.now() });
        onLogMeal('Lunch', { ...dal, id: dal.id + '_ai_' + Date.now() });

        return "✅ Done! Logged 1 Whole Wheat Roti + 1 bowl Yellow Dal Tadka to your Lunch. Total added: 258 kcal and 10.6g protein. Great choice!";
      }

      if (query.includes('dosa') || query.includes('idli')) {
        const food = query.includes('dosa')
          ? REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_masala_dosa')
          : REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_idli');

        onLogMeal('Breakfast', { ...food, id: food.id + '_ai_' + Date.now() });
        return `✅ Added 1 ${food.name} (${food.calories} kcal, ${food.protein}g protein) to your Breakfast log!`;
      }

      if (query.includes('egg') || query.includes('eggs')) {
        const egg = REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_boiled_eggs');
        onLogMeal('Evening Snack', { ...egg, id: egg.id + '_ai_' + Date.now() });
        return "✅ Logged 1 Boiled Egg (78 kcal, 6.3g Protein) to your Evening Snack. High-quality protein source!";
      }

      if (query.includes('chicken')) {
        const chicken = REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_chicken_breast');
        onLogMeal('Lunch', { ...chicken, id: chicken.id + '_ai_' + Date.now() });
        return "✅ Logged 100g Grilled Chicken Breast (165 kcal, 31g protein!) to Lunch. Excellent lean protein choice!";
      }

      if (query.includes('paneer')) {
        const paneer = REGIONAL_FOOD_DATABASE.find(f => f.id === 'food_paneer_raw');
        onLogMeal('Lunch', { ...paneer, id: paneer.id + '_ai_' + Date.now() });
        return "✅ Logged 100g Low Fat Paneer (180 kcal, 18g protein) to Lunch. Perfect vegetarian protein source!";
      }
    }

    // Check if user is completing workout via text
    if (query.includes('completed my workout') || query.includes('done with workout') || query.includes('workout complete') || query.includes('finished workout')) {
      onLogWorkout("AI Coach Session");
      return "🏆 Fantastic! Your AI Coach Session has been logged. Streak updated! Remember to hydrate and get 7-8 hours of sleep for optimal recovery.";
    }

    // Safety and Injuries
    if (query.includes('squat') && (profile.injuries || []).includes('knee')) {
      return "⚠️ Since you have knee sensitivity, avoid jumping squats or deep squats. Focus on:\n• Shallow squats (hip crease above knees)\n• Glute Bridges (zero knee pressure)\n• Seated leg press (if at gym)\n\nAll these are pre-filtered in your AI Coach plan!";
    }

    if (query.includes('knee') || query.includes('injury') || query.includes('pain')) {
      return "🛡️ Safety First! Always warm up for 5+ minutes. Avoid Jumping Jacks, Jump Squats. Your workout plan has been pre-filtered to remove high-impact movements based on your profile.";
    }

    // Regional Food Recommendations
    if (query.includes('protein') || query.includes('snack')) {
      if (query.includes('south')) {
        return "🍽️ High-protein South Indian snacks:\n• Green Gram Sundal (Sprouted Moong) — 9g protein per bowl\n• 2 Steamed Ragi Idlis with Sambar — 8g protein\n• Pesarattu (Green Moong Dosa) — 10g protein\n\nAvoid deep-fried Vadas for cutting goals!";
      }
      if (query.includes('north') || query.includes('vegetarian')) {
        return "💪 High-protein North Indian options:\n• 100g Grilled Paneer — 18g protein\n• Masala Chana (chickpeas) — 9g per 100g\n• Dal Tadka + Roti combo — 10.6g protein\n\nAll available in your Diet Planner!";
      }
      return `🥗 Top Indian protein sources for you (${profile.dietPreference}):\n• 100g Paneer — 18g protein\n• 2 Boiled Eggs — 12.6g protein\n• Dal Tadka bowl — 7.2g protein\n• Rajma bowl — 9.8g protein`;
    }

    if (query.includes('fasting') || query.includes('festival') || query.includes('navratri') || query.includes('ramadan')) {
      return "🌙 Festival/Fasting Mode is available in the Diet Planner tab! It:\n• Reduces calorie target by 25%\n• Shows only Vegetarian & Jain foods\n• Prioritizes foods like Pakhala, Dhokla, Sabudana\n\nTap 'Diet Planner → Enable Fasting Mode' to activate!";
    }

    if (query.includes('calories') || query.includes('target') || query.includes('macros')) {
      const foodCalories = dailyLog.meals.reduce((sum, m) => sum + m.calories, 0);
      const remaining = Math.max(0, profile.calorieTarget - foodCalories);
      const pct = Math.round((foodCalories / profile.calorieTarget) * 100);
      return `📊 Daily Calorie Status:\n• Target: ${profile.calorieTarget} kcal\n• Eaten: ${foodCalories} kcal (${pct}%)\n• Remaining: ${remaining} kcal\n\nProtein: ${profile.proteinTarget}g target | Carbs: ${profile.carbsTarget}g | Fats: ${profile.fatTarget}g`;
    }

    if (query.includes('bmi') || query.includes('body mass')) {
      const bmi = (parseFloat(profile.weight) / Math.pow(parseFloat(profile.height) / 100, 2)).toFixed(1);
      let category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight ✅' : bmi < 30 ? 'Overweight' : 'Obese';
      return `📏 Your BMI: ${bmi} — ${category}\n• Height: ${profile.height}cm | Weight: ${profile.weight}kg\n• Goal: ${profile.fitnessGoal}\n\nYour ${profile.fitnessGoal === 'cutting' ? 'calorie deficit' : profile.fitnessGoal === 'bulking' ? 'calorie surplus' : 'maintenance'} plan is calibrated for your BMI!`;
    }

    if (query.includes('water') || query.includes('hydration')) {
      return `💧 Hydration status: ${dailyLog.waterIntake}/12 cups today.\n\nTips for hydration:\n• Drink 1 glass before each meal\n• Keep water near your workout space\n• Coconut water is excellent post-workout\n• Target 3-4L total for high-intensity days`;
    }

    if (query.includes('sleep') || query.includes('recovery')) {
      return "😴 Recovery is 50% of your progress! Aim for:\n• 7-9 hours deep sleep\n• Avoid screens 1hr before bed\n• Sleep before 11 PM for optimal muscle repair\n• Ashwagandha (500mg) can improve sleep quality naturally";
    }

    if (query.includes('motivation') || query.includes('tired') || query.includes('give up') || query.includes('demotivated')) {
      const quotes = [
        "💪 \"Strength doesn't come from what you can do. It comes from overcoming what you thought you couldn't.\"",
        "🔥 \"The only bad workout is the one that didn't happen. Even 10 minutes counts today!\"",
        "🏆 \"Every champion was once a beginner. Your streak of " + dailyLog.workoutStreak + " days shows you're not giving up!\""
      ];
      return quotes[Math.floor(Math.random() * quotes.length)] + "\n\nRemember: Progress > Perfection. Log a 15-minute walk today if you're tired — anything counts!";
    }

    if (query.includes('recommend') || query.includes('suggest') || query.includes('what should i eat')) {
      const goal = profile.fitnessGoal;
      if (goal === 'bulking') {
        return "🍽️ For muscle building today, try:\n• Breakfast: Paneer bhurji + 2 Rotis (high protein start)\n• Lunch: Rajma Chawal + salad (complex carbs + protein)\n• Snack: 2 Boiled eggs + banana\n• Dinner: Grilled Chicken/Paneer + veggies + 1 Roti";
      } else if (goal === 'cutting') {
        return "🥗 For fat loss today, try:\n• Breakfast: 2 Steamed Idlis + Sambar (low cal, filling)\n• Lunch: Dal Tadka + 1 Roti + cucumber salad\n• Snack: 1 Boiled Egg + green tea\n• Dinner: Mixed veg sabji + 1 Roti (keep light!)";
      }
      return "⚖️ For maintenance today:\n• Breakfast: Poha + Chai\n• Lunch: Dal + Roti + sabji + curd\n• Snack: Dhokla or fruit\n• Dinner: Light sabji + Roti/Rice";
    }

    // Default Fallback
    const defaults = [
      `💡 I can help you with food logging, workout advice, injury questions, calorie tracking, and meal suggestions! Try asking:\n• "Suggest a high protein snack"\n• "Log 2 rotis and dal"\n• "How many calories do I have left?"\n• "Recommend today's meals"`,
      `🌟 Keep up the great work! You've logged ${dailyLog.meals.length} food items today. Remember to:\n• Stay hydrated (${dailyLog.waterIntake}/12 cups)\n• Complete today's workout\n• Get 7-8 hours of sleep tonight`,
      `🤖 Aria AI here! Ask me anything about:\n• Indian regional food nutrition\n• Exercise form & injury prevention\n• Your daily calorie & macro status\n• Personalized meal recommendations`
    ];
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  const renderTypingIndicator = () => (
    <div className="chat-typing-indicator">
      <div className="typing-dot" />
      <div className="typing-dot" />
      <div className="typing-dot" />
    </div>
  );

  const renderMessages = () => (
    <div className="chat-messages" style={{ height: inlineMode ? '380px' : 'auto' }}>
      {messages.map(msg => (
        <div key={msg.id} className={`chat-message ${msg.sender}`} style={{
          whiteSpace: 'pre-line',
          lineHeight: '1.5'
        }}>
          {msg.text}
        </div>
      ))}
      {isTyping && renderTypingIndicator()}
      <div ref={messageEndRef} />
    </div>
  );

  const renderInputArea = () => (
    <div className="chat-input-area">
      <input
        ref={inputRef}
        type="text"
        className="chat-input"
        placeholder={isVoiceActive ? '🎙️ Listening...' : 'Ask about food, workouts, macros...'}
        value={inputVal}
        onChange={(e) => setInputVal(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && !isTyping && handleSend(inputVal)}
        disabled={isVoiceActive || isTyping}
      />
      <button
        className={`chat-voice-btn ${isVoiceActive ? 'active voice-pulse-ring' : ''}`}
        onClick={handleVoiceToggle}
        title="Simulate Voice Guided Coaching (hands-free)"
        disabled={isTyping}
      >
        {isVoiceActive ? '🔴' : '🎙️'}
      </button>
      <button
        className="chat-send-btn"
        onClick={() => handleSend(inputVal)}
        disabled={isVoiceActive || isTyping || !inputVal.trim()}
        style={{ opacity: (!inputVal.trim() || isTyping) ? 0.4 : 1 }}
      >
        ➔
      </button>
    </div>
  );

  const quickSuggestions = [
    "Suggest high protein snack",
    "Can I squat with knee pain?",
    "Log 2 rotis and dal tadka",
    "How many calories left today?",
    "Recommend today's meals"
  ];

  const floatingSuggestions = ["Protein snack", "Knee pain", "Ate roti and dal", "Check calories"];

  // Inline mode (tab page)
  if (inlineMode) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Page Header */}
        <div className="page-section-header">
          <h2>🤖 Aria AI Coach</h2>
          <p>Your personal AI trainer and Indian nutrition expert. Ask me anything!</p>
        </div>

        <div className="card" style={{ padding: 0, overflow: 'hidden', minHeight: '580px', display: 'flex', flexDirection: 'column' }}>
          {/* Chat Header */}
          <div style={{ background: 'var(--primary-gradient)', padding: '1rem 1.5rem', color: 'white', display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div className="chat-avatar" style={{ fontSize: '1.5rem' }}>🤖</div>
            <div>
              <div className="chat-title" style={{ fontSize: '1.05rem' }}>Aria AI Coach</div>
              <div className="chat-subtitle">Personal Trainer &amp; Regional Nutritionist • Always available</div>
            </div>
            <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#00e676', animation: 'voicePulse 2s infinite' }} />
              <span style={{ fontSize: '0.75rem', opacity: 0.9 }}>Online</span>
            </div>
          </div>

          {renderMessages()}

          {/* Quick Suggestion Chips */}
          <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem 1rem', overflowX: 'auto', borderTop: '1px solid var(--border-color)', backgroundColor: 'rgba(255,255,255,0.01)', flexShrink: 0 }}>
            {quickSuggestions.map(suggest => (
              <button
                key={suggest}
                onClick={() => handleSend(suggest)}
                disabled={isTyping}
                style={{
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text-secondary)',
                  padding: '0.3rem 0.75rem',
                  borderRadius: '16px',
                  fontSize: '0.75rem',
                  cursor: isTyping ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease',
                  opacity: isTyping ? 0.5 : 1
                }}
                onMouseEnter={e => { if (!isTyping) { e.target.style.borderColor = 'var(--primary)'; e.target.style.color = 'var(--primary)'; } }}
                onMouseLeave={e => { e.target.style.borderColor = 'var(--border-color)'; e.target.style.color = 'var(--text-secondary)'; }}
              >
                {suggest}
              </button>
            ))}
          </div>

          {renderInputArea()}
        </div>

        {/* Tips card */}
        <div className="card" style={{ background: 'rgba(157, 78, 221, 0.05)', borderColor: 'rgba(157, 78, 221, 0.2)' }}>
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: '#9d4edd', marginBottom: '0.25rem' }}>💡 Aria Can Help You</div>
              <ul style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', paddingLeft: '1.2rem', lineHeight: '1.7', margin: 0 }}>
                <li>Log meals by typing naturally</li>
                <li>Get injury-safe exercise alternatives</li>
                <li>Check daily calorie & macro status</li>
              </ul>
            </div>
            <div style={{ flex: 1, minWidth: '180px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase', color: '#9d4edd', marginBottom: '0.25rem' }}>🎙️ Voice Commands</div>
              <ul style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', paddingLeft: '1.2rem', lineHeight: '1.7', margin: 0 }}>
                <li>"Log 2 rotis and dal tadka"</li>
                <li>"Suggest South Indian protein snack"</li>
                <li>"Completed my workout"</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Floating Mode for Bottom Right Corner
  return (
    <div className="chat-widget">
      {isOpen && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-header-info">
              <div className="chat-avatar">🤖</div>
              <div>
                <div className="chat-title">Aria AI Coach</div>
                <div className="chat-subtitle">
                  {isTyping ? '✍️ Typing...' : '● Active Voice Assistant'}
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.25rem' }}
            >
              ×
            </button>
          </div>

          {renderMessages()}

          {/* Quick suggestions inside floating window */}
          <div style={{ display: 'flex', gap: '0.35rem', padding: '0.5rem 0.75rem', overflowX: 'auto', borderTop: '1px solid var(--border-color)', backgroundColor: 'rgba(0,0,0,0.1)', flexShrink: 0 }}>
            {floatingSuggestions.map(s => (
              <button
                key={s}
                onClick={() => handleSend(s)}
                disabled={isTyping}
                style={{
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255,255,255,0.03)',
                  color: 'var(--text-secondary)',
                  padding: '0.2rem 0.5rem',
                  borderRadius: '12px',
                  fontSize: '0.7rem',
                  cursor: isTyping ? 'not-allowed' : 'pointer',
                  whiteSpace: 'nowrap',
                  opacity: isTyping ? 0.5 : 1
                }}
              >
                {s}
              </button>
            ))}
          </div>

          {renderInputArea()}
        </div>
      )}
      <button
        className="chat-bubble-btn"
        onClick={() => { setIsOpen(!isOpen); if (!isOpen && inputRef.current) setTimeout(() => inputRef.current?.focus(), 100); }}
        title="Chat with Aria AI Fitness Coach"
        style={{ position: 'relative' }}
      >
        💬
        {/* Notification dot when closed */}
        {!isOpen && messages.length > 1 && (
          <div style={{
            position: 'absolute',
            top: '2px',
            right: '2px',
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: 'var(--secondary)',
            border: '2px solid var(--bg-base)',
            animation: 'voicePulse 2s infinite'
          }} />
        )}
      </button>
    </div>
  );
}
