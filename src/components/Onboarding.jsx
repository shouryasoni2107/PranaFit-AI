import React, { useState } from 'react';
import { ONBOARDING_STEPS } from '../data/mockData';

export default function Onboarding({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    age: '',
    gender: 'Male',
    height: '',
    weight: '',
    fitnessGoal: 'cutting',
    fitnessLevel: 'beginner',
    workoutLocation: 'Home (No Equipment)',
    dietPreference: 'Vegetarian',
    availableTime: '30 mins',
    injuries: []
  });

  const stepInfo = ONBOARDING_STEPS[currentStep];

  const handleInputChange = (name, value) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (name, value) => {
    setFormData(prev => {
      const currentValues = prev[name] || [];
      const updatedValues = currentValues.includes(value)
        ? currentValues.filter(v => v !== value)
        : [...currentValues, value];
      return { ...prev, [name]: updatedValues };
    });
  };

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      // Calculate BMR and Targets
      const height = parseFloat(formData.height) || 170;
      const weight = parseFloat(formData.weight) || 70;
      const age = parseInt(formData.age) || 25;
      
      let bmr = 0;
      if (formData.gender === 'Male') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
      } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
      }
      
      const tdee = Math.round(bmr * 1.375); // Active factor
      
      let calorieTarget = tdee;
      let proteinTarget = Math.round(weight * 1.5);
      let carbsTarget = 200;
      let fatTarget = 65;

      if (formData.fitnessGoal === 'bulking') {
        calorieTarget = tdee + 350;
        proteinTarget = Math.round(weight * 2.0);
        carbsTarget = Math.round((calorieTarget * 0.5) / 4);
        fatTarget = Math.round((calorieTarget * 0.25) / 9);
      } else if (formData.fitnessGoal === 'cutting') {
        calorieTarget = tdee - 450;
        proteinTarget = Math.round(weight * 2.2);
        carbsTarget = Math.round((calorieTarget * 0.35) / 4);
        fatTarget = Math.round((calorieTarget * 0.25) / 9);
      } else {
        // Maintenance
        calorieTarget = tdee;
        proteinTarget = Math.round(weight * 1.6);
        carbsTarget = Math.round((calorieTarget * 0.5) / 4);
        fatTarget = Math.round((calorieTarget * 0.3) / 9);
      }

      onComplete({
        ...formData,
        calorieTarget,
        proteinTarget,
        carbsTarget,
        fatTarget,
        tdee
      });
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const isStepValid = () => {
    if (stepInfo.id === 'demographics') {
      return formData.age && formData.height && formData.weight;
    }
    return true;
  };

  return (
    <div style={{ maxWidth: '600px', margin: '4rem auto', padding: '1rem' }}>
      <div className="card card-primary" style={{ padding: '2.5rem' }}>
        {/* Step Indicator */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '2rem' }}>
          {ONBOARDING_STEPS.map((_, index) => (
            <div
              key={index}
              style={{
                flex: 1,
                height: '4px',
                borderRadius: '2px',
                background: index <= currentStep ? 'var(--primary-gradient)' : 'rgba(255,255,255,0.1)',
                transition: 'background 0.3s'
              }}
            />
          ))}
        </div>

        <h2 style={{ marginBottom: '0.5rem', textAlign: 'left' }}>{stepInfo.title}</h2>
        <p style={{ marginBottom: '2rem', textAlign: 'left', fontSize: '0.95rem' }}>{stepInfo.subtitle}</p>

        <div style={{ minHeight: '220px', marginBottom: '2rem' }}>
          {stepInfo.fields.map(field => {
            if (field.type === 'number') {
              return (
                <div key={field.name} className="form-group">
                  <label className="form-label">{field.label}</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder={field.placeholder}
                    value={formData[field.name]}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                  />
                </div>
              );
            }

            if (field.type === 'select') {
              return (
                <div key={field.name} className="form-group">
                  <label className="form-label">{field.label}</label>
                  <select
                    className="form-select"
                    value={formData[field.name]}
                    onChange={(e) => handleInputChange(field.name, e.target.value)}
                  >
                    {field.options.map(opt => (
                      <option key={opt} value={opt} style={{ background: '#12141c' }}>{opt}</option>
                    ))}
                  </select>
                </div>
              );
            }

            if (field.type === 'option-grid') {
              return (
                <div key={field.name} className="form-group">
                  <label className="form-label">{field.label}</label>
                  <div className="options-grid">
                    {field.options.map(opt => (
                      <div
                        key={opt.value}
                        className={`option-card ${formData[field.name] === opt.value ? 'selected' : ''}`}
                        onClick={() => handleInputChange(field.name, opt.value)}
                      >
                        <span className="option-card-icon">{opt.icon}</span>
                        <span className="option-card-title">{opt.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            }

            if (field.type === 'checkbox-grid') {
              return (
                <div key={field.name} className="form-group">
                  <label className="form-label">{field.label}</label>
                  <div className="options-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    {field.options.map(opt => {
                      const isSelected = (formData[field.name] || []).includes(opt.value);
                      return (
                        <div
                          key={opt.value}
                          className={`option-card ${isSelected ? 'selected' : ''}`}
                          onClick={() => handleCheckboxChange(field.name, opt.value)}
                          style={{ flexDirection: 'row', justifyContent: 'flex-start', padding: '0.85rem' }}
                        >
                          <span className="option-card-icon" style={{ marginRight: '0.5rem' }}>{opt.icon}</span>
                          <span className="option-card-title">{opt.label}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            }

            return null;
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2rem' }}>
          <button
            className="btn btn-ghost"
            onClick={handlePrev}
            disabled={currentStep === 0}
            style={{ padding: '0.65rem 1.25rem' }}
          >
            Back
          </button>
          
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!isStepValid()}
            style={{ padding: '0.65rem 1.75rem' }}
          >
            {currentStep === ONBOARDING_STEPS.length - 1 ? 'Generate Plan 💪' : 'Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}
