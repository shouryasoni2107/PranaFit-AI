import React, { useState } from 'react';
import { REGIONAL_FOOD_DATABASE } from '../data/mockData';

export default function DietPlanner({ profile, dailyLog, onLogMeal, onRemoveMeal, fastingMode, onToggleFastingMode, showToast }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('All');
  const [selectedDietType, setSelectedDietType] = useState('All');
  const [targetMeal, setTargetMeal] = useState('Breakfast');

  // Custom food form state
  const [customName, setCustomName] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Fasting logic overrides
  const effectiveCalorieTarget = fastingMode 
    ? Math.round(profile.calorieTarget * 0.75) 
    : profile.calorieTarget;

  // Filter food items
  const filteredFoods = REGIONAL_FOOD_DATABASE.filter(food => {
    // Search filter
    const matchesSearch = food.name.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Region filter
    const matchesRegion = selectedRegion === 'All' || food.region === selectedRegion || food.region === 'Common';
    
    // Diet Type filter
    let matchesDiet = true;
    if (fastingMode) {
      // In fasting mode, strictly Veg or Jain
      matchesDiet = food.dietType === 'Vegetarian' || food.dietType === 'Jain' || food.dietType === 'Vegan';
    } else if (selectedDietType !== 'All') {
      if (selectedDietType === 'Vegetarian') {
        matchesDiet = food.dietType === 'Vegetarian' || food.dietType === 'Vegan' || food.dietType === 'Jain';
      } else if (selectedDietType === 'Vegan') {
        matchesDiet = food.dietType === 'Vegan';
      } else if (selectedDietType === 'Jain') {
        matchesDiet = food.dietType === 'Jain' || food.dietType === 'Vegan';
      } else {
        matchesDiet = food.dietType === selectedDietType;
      }
    }
    
    return matchesSearch && matchesRegion && matchesDiet;
  });

  const handleLogFood = (food) => {
    onLogMeal(targetMeal, {
      id: food.id + '_' + Date.now(),
      name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      region: food.region,
      dietType: food.dietType,
      servingSize: food.servingSize
    });
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!customName || !customCalories) return;

    const customFood = {
      id: 'custom_' + Date.now(),
      name: customName,
      calories: parseInt(customCalories) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fat: parseFloat(customFat) || 0,
      region: 'Custom',
      dietType: 'Vegetarian',
      servingSize: '1 portion'
    };

    onLogMeal(targetMeal, customFood);
    setCustomName('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setShowCustomForm(false);
  };

  const getMealTotal = (mealName, metric) => {
    return dailyLog.meals
      .filter(m => m.mealType === mealName)
      .reduce((sum, item) => sum + (item[metric] || 0), 0);
  };

  const totalEaten = dailyLog.meals.reduce((sum, item) => sum + item.calories, 0);

  const getDietBadge = (type) => {
    if (type === 'Vegetarian') return <span className="badge badge-veg">Veg</span>;
    if (type === 'Vegan') return <span className="badge badge-veg">Vegan</span>;
    if (type === 'Jain') return <span className="badge badge-jain">Jain</span>;
    if (type === 'Non-Vegetarian') return <span className="badge badge-nonveg">Non-Veg</span>;
    return <span className="badge" style={{ backgroundColor: 'rgba(255,255,255,0.1)' }}>{type}</span>;
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {/* Page Header */}
      <div className="page-section-header">
        <h2>🥗 Diet Planner</h2>
        <p>Log meals from India's rich regional cuisine. Track macros and manage fasting modes.</p>
      </div>

      {/* Festival Mode Alert Banner */}
      <div 
        className="card" 
        style={{ 
          marginBottom: '1.5rem', 
          background: fastingMode ? 'linear-gradient(135deg, rgba(255, 179, 0, 0.15) 0%, rgba(255, 94, 58, 0.1) 100%)' : 'rgba(255,255,255,0.02)',
          borderColor: fastingMode ? 'var(--warning)' : 'var(--border-color)',
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '1.25rem 2rem'
        }}
      >
        <div>
          <h3 style={{ fontFamily: 'var(--font-display)', color: fastingMode ? 'var(--warning)' : 'white' }}>
            🌸 Festival & Fasting Mode
          </h3>
          <p style={{ fontSize: '0.85rem', marginTop: '0.25rem', color: fastingMode ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
            {fastingMode 
              ? 'Active: Calorie target reduced by 25%. Restricted to fasting-approved Vegetarian and Jain selections.'
              : 'Adapt your nutrition target for festivals (e.g. Navratri, Ramadan, Diwali).'}
          </p>
        </div>
        <button
          className={`btn ${fastingMode ? 'btn-secondary' : 'btn-ghost'}`}
          onClick={onToggleFastingMode}
          style={{ padding: '0.5rem 1.25rem', fontSize: '0.9rem' }}
        >
          {fastingMode ? 'Disable Fasting Mode' : 'Enable Fasting Mode'}
        </button>
      </div>

      <div className="dashboard-grid">
        {/* Left Side: Meal Logger */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {['Breakfast', 'Lunch', 'Evening Snack', 'Dinner'].map(mealName => {
            const mealItems = dailyLog.meals.filter(item => item.mealType === mealName);
            const mealCal = getMealTotal(mealName, 'calories');
            return (
              <div key={mealName} className="card card-secondary">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-display)' }}>{mealName}</h3>
                  <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      Total: <strong>{mealCal} kcal</strong>
                    </span>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setTargetMeal(mealName)}
                      style={{ 
                        padding: '0.3rem 0.6rem', 
                        fontSize: '0.8rem',
                        borderColor: targetMeal === mealName ? 'var(--primary)' : 'var(--border-color)',
                        color: targetMeal === mealName ? 'var(--primary)' : 'var(--text-secondary)'
                      }}
                    >
                      Log Here
                    </button>
                  </div>
                </div>

                {mealItems.length === 0 ? (
                  <div style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem', textAlign: 'center', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)' }}>
                    No food items logged for {mealName} yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    {mealItems.map(item => (
                      <div key={item.id} className="list-item-hover">
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{item.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                            {item.servingSize} • P: {item.protein}g | C: {item.carbs}g | F: {item.fat}g
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontWeight: '600' }}>{item.calories} kcal</span>
                          <button
                            onClick={() => onRemoveMeal(item.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '1.1rem' }}
                            title="Remove item"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Side: Food DB Search & Custom Entry */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {/* Search Card */}
          <div className="card">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: '1rem' }}>
              Add Food to <span style={{ color: 'var(--primary)' }}>{targetMeal}</span>
            </h3>
            
            <div className="form-group">
              <input
                type="text"
                className="form-input"
                placeholder="🔍 Search Biryani, Roti, Dosa..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {/* Region Filters */}
            <div style={{ marginBottom: '1rem' }}>
              <div className="form-label" style={{ marginBottom: '0.4rem' }}>Region</div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {['All', 'North India', 'South India', 'West India', 'East India'].map(reg => (
                  <button
                    key={reg}
                    onClick={() => setSelectedRegion(reg)}
                    style={{
                      border: 'none',
                      background: selectedRegion === reg ? 'var(--primary-gradient)' : 'rgba(255,255,255,0.04)',
                      color: selectedRegion === reg ? 'white' : 'var(--text-secondary)',
                      padding: '0.25rem 0.65rem',
                      fontSize: '0.8rem',
                      borderRadius: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    {reg.replace(' India', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Diet Type Filters */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div className="form-label" style={{ marginBottom: '0.4rem' }}>Dietary Choice</div>
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {['All', 'Vegetarian', 'Vegan', 'Jain', 'Non-Vegetarian'].map(diet => (
                  <button
                    key={diet}
                    disabled={fastingMode && (diet === 'Non-Vegetarian' || diet === 'All')}
                    onClick={() => setSelectedDietType(diet)}
                    style={{
                      border: 'none',
                      background: selectedDietType === diet ? 'var(--secondary-gradient)' : 'rgba(255,255,255,0.04)',
                      color: selectedDietType === diet ? '#08090d' : 'var(--text-secondary)',
                      padding: '0.25rem 0.65rem',
                      fontSize: '0.8rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      opacity: fastingMode && (diet === 'Non-Vegetarian' || diet === 'All') ? 0.3 : 1
                    }}
                  >
                    {diet.replace('-Vegetarian', '')}
                  </button>
                ))}
              </div>
            </div>

            {/* Results list */}
            <div style={{ maxHeight: '280px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '0.25rem' }}>
              {filteredFoods.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '1rem' }}>
                  No matching foods found. Try adding a custom meal below!
                </div>
              ) : (
                filteredFoods.map(food => (
                  <div
                    key={food.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '0.65rem',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '0.9rem' }}>{food.name}</strong>
                        {getDietBadge(food.dietType)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {food.servingSize} • {food.region}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>{food.calories} kcal</span>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleLogFood(food)}
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
                      >
                        + Log
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Custom Add Trigger */}
            <div style={{ marginTop: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
              {!showCustomForm ? (
                <button
                  className="btn btn-ghost btn-block"
                  onClick={() => setShowCustomForm(true)}
                  style={{ padding: '0.5rem', fontSize: '0.85rem' }}
                >
                  + Add Custom Log
                </button>
              ) : (
                <form onSubmit={handleAddCustom} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Food Name (e.g. Masala Chai)"
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-row">
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Calories"
                      value={customCalories}
                      onChange={(e) => setCustomCalories(e.target.value)}
                      required
                    />
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Protein (g)"
                      value={customProtein}
                      onChange={(e) => setCustomProtein(e.target.value)}
                    />
                  </div>
                  <div className="form-row">
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Carbs (g)"
                      value={customCarbs}
                      onChange={(e) => setCustomCarbs(e.target.value)}
                    />
                    <input
                      type="number"
                      className="form-input"
                      placeholder="Fat (g)"
                      value={customFat}
                      onChange={(e) => setCustomFat(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setShowCustomForm(false)}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      style={{ padding: '0.35rem 1rem', fontSize: '0.8rem' }}
                    >
                      Save Custom
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
