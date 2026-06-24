// Mock Database for regional Indian foods, exercises, and onboarding configuration

export const ONBOARDING_STEPS = [
  {
    id: 'demographics',
    title: 'Tell us about yourself',
    subtitle: 'This helps us calculate your calorie targets and baseline metrics.',
    fields: [
      { name: 'age', label: 'Age', type: 'number', placeholder: 'e.g. 28', min: 12, max: 100 },
      { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other'] },
      { name: 'height', label: 'Height (cm)', type: 'number', placeholder: 'e.g. 175' },
      { name: 'weight', label: 'Weight (kg)', type: 'number', placeholder: 'e.g. 72' }
    ]
  },
  {
    id: 'fitness_profile',
    title: 'What is your fitness level?',
    subtitle: 'We will calibrate exercise complexity based on this.',
    fields: [
      {
        name: 'fitnessGoal',
        label: 'Primary Goal',
        type: 'option-grid',
        options: [
          { value: 'cutting', label: 'Lose Weight (Cutting)', icon: '🔥' },
          { value: 'bulking', label: 'Gain Muscle (Bulking)', icon: '💪' },
          { value: 'maintenance', label: 'Stay Fit (Maintenance)', icon: '⚖️' }
        ]
      },
      {
        name: 'fitnessLevel',
        label: 'Experience Level',
        type: 'option-grid',
        options: [
          { value: 'beginner', label: 'Beginner', icon: '🌱' },
          { value: 'intermediate', label: 'Intermediate', icon: '⚡' },
          { value: 'advanced', label: 'Advanced', icon: '🏆' }
        ]
      }
    ]
  },
  {
    id: 'preferences',
    title: 'Preferences & Safety',
    subtitle: 'Customize workout environment and dietary preferences.',
    fields: [
      {
        name: 'workoutLocation',
        label: 'Workout Location',
        type: 'select',
        options: ['Home (No Equipment)', 'Gym (Full Equipment)', 'Outdoor']
      },
      {
        name: 'dietPreference',
        label: 'Dietary Choice',
        type: 'select',
        options: ['Vegetarian', 'Vegan', 'Jain', 'Eggetarian', 'Non-Vegetarian']
      },
      {
        name: 'availableTime',
        label: 'Daily Available Time (minutes)',
        type: 'select',
        options: ['15 mins', '30 mins', '45 mins', '60 mins']
      }
    ]
  },
  {
    id: 'injuries',
    title: 'Injuries & Health Conditions',
    subtitle: 'Select any active issues. The AI Coach will safety-filter your exercises.',
    fields: [
      {
        name: 'injuries',
        label: 'Select all that apply',
        type: 'checkbox-grid',
        options: [
          { value: 'knee', label: 'Knee Pain / Injury', icon: '🦵' },
          { value: 'back', label: 'Lower Back Pain', icon: '🧘' },
          { value: 'shoulder', label: 'Shoulder Pain', icon: '💪' },
          { value: 'hypertension', label: 'Hypertension', icon: '❤️' }
        ]
      }
    ]
  }
];

export const EXERCISE_LIBRARY = [
  // Strength
  {
    id: 'ex_pushups',
    name: 'Push-ups',
    category: 'Strength',
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    muscleGroups: ['Chest', 'Triceps', 'Shoulders'],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-man-doing-push-ups-on-the-gym-floor-41662-large.mp4',
    instructions: [
      'Start in a plank position with hands slightly wider than shoulder-width.',
      'Lower your body until your chest almost touches the floor.',
      'Push your body back up to the starting position.',
      'Keep your core engaged throughout.'
    ],
    commonMistakes: [
      'Sagging hips or arching the lower back.',
      'Flaring elbows out too wide.',
      'Incomplete range of motion.'
    ],
    injuryWarnings: 'If you have shoulder pain, perform incline pushups or keep elbows tucked at 45 degrees.',
    restrictedFor: ['shoulder']
  },
  {
    id: 'ex_bodyweight_squats',
    name: 'Bodyweight Squats',
    category: 'Strength',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Quads', 'Glutes', 'Hamstrings'],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-athletic-man-doing-squats-in-a-sunny-park-41656-large.mp4',
    instructions: [
      'Stand with feet shoulder-width apart, toes pointing slightly out.',
      'Push your hips back and bend your knees to lower your body.',
      'Go down until thighs are parallel to the ground (or as comfortable).',
      'Push through your heels to return to standing.'
    ],
    commonMistakes: [
      'Knees caving inwards.',
      'Heels lifting off the ground.',
      'Rounding the spine.'
    ],
    injuryWarnings: 'Keep squat depth shallow (above 90 degrees) if knee pain occurs.',
    restrictedFor: [] // Knee is managed by depth or alternate exercises in engine
  },
  {
    id: 'ex_jump_squats',
    name: 'Jump Squats',
    category: 'HIIT',
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    muscleGroups: ['Quads', 'Glutes', 'Calves'],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-man-performing-jump-squats-at-the-gym-41648-large.mp4',
    instructions: [
      'Perform a standard squat, lowering your hips.',
      'Explosively jump upwards as you reach the bottom.',
      'Land softly and absorb the impact by bending your knees back into a squat.'
    ],
    commonMistakes: [
      'Landing with stiff knees.',
      'Leaning too far forward.'
    ],
    injuryWarnings: 'CRITICAL: High-impact! Avoid if you have active knee pain or joint pain.',
    restrictedFor: ['knee']
  },
  {
    id: 'ex_plank',
    name: 'Forearm Plank',
    category: 'Strength',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Abs', 'Obliques', 'Shoulders'],
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-doing-a-plank-in-front-of-a-laptop-42171-large.mp4',
    instructions: [
      'Place forearms on the floor, elbows aligned under shoulders.',
      'Extend legs straight back, balancing on toes.',
      'Maintain a straight line from head to heels.',
      'Tighten abs and squeeze glutes.'
    ],
    commonMistakes: [
      'Hips sagging or raised too high.',
      'Looking up, which strains the neck.'
    ],
    injuryWarnings: 'If lower back aches, elevate hips slightly or drop knees to the floor.',
    restrictedFor: []
  },
  {
    id: 'ex_glute_bridges',
    name: 'Glute Bridges',
    category: 'Strength',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Glutes', 'Hamstrings', 'Lower Back'],
    videoUrl: '',
    instructions: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Lifting your hips toward the ceiling while squeezing your glutes.',
      'Hold at the top for 2 seconds, then slowly lower back down.'
    ],
    commonMistakes: [
      'Arching lower back too much (overextending).',
      'Pushing through toes instead of heels.'
    ],
    injuryWarnings: 'Safe for back/knee rehab. Stop if spasm occurs.',
    restrictedFor: []
  },
  {
    id: 'ex_cat_cow',
    name: 'Cat-Cow Stretch',
    category: 'Mobility',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Spine', 'Back', 'Neck'],
    videoUrl: '',
    instructions: [
      'Start on hands and knees. Keep wrists directly under shoulders and knees under hips.',
      'Inhale: Drop your belly towards the mat, lift your chin and chest (Cow).',
      'Exhale: Draw your belly up, round your spine, and drop your head (Cat).'
    ],
    commonMistakes: [
      'Forcing extreme positions too early.',
      'Moving too fast. Synchronize with breath.'
    ],
    injuryWarnings: 'Excellent for lower back stiffness.',
    restrictedFor: []
  },
  {
    id: 'ex_jumping_jacks',
    name: 'Jumping Jacks',
    category: 'Cardio',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Full Body', 'Cardio'],
    videoUrl: '',
    instructions: [
      'Stand upright with feet together, hands at sides.',
      'Jump up, spread legs to shoulder-width, and clap hands overhead.',
      'Jump back to starting position immediately.'
    ],
    commonMistakes: [
      'Landing heavily on heels.',
      'Allowing knees to bow inward.'
    ],
    injuryWarnings: 'High impact. Avoid for knee injury.',
    restrictedFor: ['knee']
  },
  {
    id: 'ex_cobra_stretch',
    name: 'Cobra Stretch',
    category: 'Recovery',
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    muscleGroups: ['Abs', 'Lower Back', 'Chest'],
    videoUrl: '',
    instructions: [
      'Lie prone on the floor, hands next to your chest.',
      'Slowly press up, straightening arms to lift chest while keeping hips pinned to the floor.',
      'Look forward and hold for 15-30 seconds.'
    ],
    commonMistakes: [
      'Shrugging shoulders near ears.',
      'Locking out elbows if uncomfortable.'
    ],
    injuryWarnings: 'If you have acute back pain, avoid hyperextension.',
    restrictedFor: ['back']
  },
  {
    id: 'ex_overhead_press',
    name: 'Dumbbell Shoulder Press',
    category: 'Strength',
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    muscleGroups: ['Shoulders', 'Triceps'],
    videoUrl: '',
    instructions: [
      'Sit or stand holding dumbbells at shoulder level, palms forward.',
      'Press weights straight up overhead until arms are locked.',
      'Slowly lower back to shoulders.'
    ],
    commonMistakes: [
      'Arching lower back too much.',
      'Using leg momentum (if sitting).'
    ],
    injuryWarnings: 'Avoid vertical pressing if shoulder pain is active.',
    restrictedFor: ['shoulder']
  }
];

export const REGIONAL_FOOD_DATABASE = [
  // North India
  {
    id: 'food_roti',
    name: 'Whole Wheat Roti',
    region: 'North India',
    dietType: 'Vegetarian',
    servingSize: '1 medium (35g)',
    calories: 104,
    protein: 3.4,
    carbs: 22.0,
    fat: 0.4,
    fiber: 3.2
  },
  {
    id: 'food_dal_tadka',
    name: 'Yellow Dal Tadka',
    region: 'North India',
    dietType: 'Vegetarian',
    servingSize: '1 bowl (150g)',
    calories: 154,
    protein: 7.2,
    carbs: 20.3,
    fat: 4.8,
    fiber: 4.5
  },
  {
    id: 'food_paneer_butter',
    name: 'Paneer Butter Masala',
    region: 'North India',
    dietType: 'Vegetarian',
    servingSize: '1 plate (200g)',
    calories: 320,
    protein: 12.5,
    carbs: 10.2,
    fat: 26.5,
    fiber: 1.5
  },
  {
    id: 'food_rajma_chawal',
    name: 'Rajma Masala (Kidney Beans)',
    region: 'North India',
    dietType: 'Vegetarian',
    servingSize: '1 bowl (200g)',
    calories: 210,
    protein: 9.8,
    carbs: 34.5,
    fat: 4.2,
    fiber: 8.0
  },
  {
    id: 'food_chole_bhature',
    name: 'Chole Bhature',
    region: 'North India',
    dietType: 'Vegetarian',
    servingSize: '1 plate (2 bhature + chole)',
    calories: 550,
    protein: 11.2,
    carbs: 72.0,
    fat: 24.5,
    fiber: 6.2
  },

  // South India
  {
    id: 'food_idli',
    name: 'Steamed Rice Idli',
    region: 'South India',
    dietType: 'Vegan',
    servingSize: '2 pieces (80g)',
    calories: 116,
    protein: 3.2,
    carbs: 25.0,
    fat: 0.3,
    fiber: 1.2
  },
  {
    id: 'food_masala_dosa',
    name: 'Masala Dosa',
    region: 'South India',
    dietType: 'Vegetarian',
    servingSize: '1 dosa with potato filling (150g)',
    calories: 310,
    protein: 5.6,
    carbs: 48.0,
    fat: 11.2,
    fiber: 2.5
  },
  {
    id: 'food_sambar',
    name: 'Mixed Veg Sambar',
    region: 'South India',
    dietType: 'Vegan',
    servingSize: '1 cup (150ml)',
    calories: 98,
    protein: 3.8,
    carbs: 14.5,
    fat: 2.8,
    fiber: 3.1
  },
  {
    id: 'food_coconut_chutney',
    name: 'Coconut Chutney',
    region: 'South India',
    dietType: 'Vegetarian',
    servingSize: '2 tbsp (30g)',
    calories: 75,
    protein: 0.9,
    carbs: 3.5,
    fat: 6.8,
    fiber: 1.4
  },

  // West India
  {
    id: 'food_poha',
    name: 'Kanda Poha',
    region: 'West India',
    dietType: 'Vegetarian',
    servingSize: '1 plate (150g)',
    calories: 220,
    protein: 4.2,
    carbs: 41.0,
    fat: 4.5,
    fiber: 2.1
  },
  {
    id: 'food_methi_thepla',
    name: 'Methi Thepla',
    region: 'West India',
    dietType: 'Vegetarian',
    servingSize: '1 piece (40g)',
    calories: 125,
    protein: 3.1,
    carbs: 18.2,
    fat: 4.5,
    fiber: 1.8
  },
  {
    id: 'food_dhokla',
    name: 'Khaman Dhokla',
    region: 'West India',
    dietType: 'Vegetarian',
    servingSize: '2 pieces (80g)',
    calories: 152,
    protein: 5.8,
    carbs: 22.4,
    fat: 4.6,
    fiber: 1.5
  },

  // East India
  {
    id: 'food_fish_curry',
    name: 'Bengali Rohu Fish Curry',
    region: 'East India',
    dietType: 'Non-Vegetarian',
    servingSize: '1 bowl with 1 piece fish (200g)',
    calories: 240,
    protein: 18.5,
    carbs: 6.5,
    fat: 15.2,
    fiber: 1.0
  },
  {
    id: 'food_pakhala',
    name: 'Pakhala Bhata (Fermented Rice)',
    region: 'East India',
    dietType: 'Vegan',
    servingSize: '1 plate (250g)',
    calories: 195,
    protein: 3.5,
    carbs: 42.0,
    fat: 0.6,
    fiber: 1.1
  },
  {
    id: 'food_litti_chokha',
    name: 'Litti Chokha',
    region: 'East India',
    dietType: 'Vegetarian',
    servingSize: '2 Litti + Chokha',
    calories: 380,
    protein: 10.4,
    carbs: 58.2,
    fat: 11.5,
    fiber: 7.2
  },

  // Generic/Common
  {
    id: 'food_boiled_eggs',
    name: 'Boiled Egg',
    region: 'Common',
    dietType: 'Eggetarian',
    servingSize: '1 large (50g)',
    calories: 78,
    protein: 6.3,
    carbs: 0.6,
    fat: 5.3,
    fiber: 0
  },
  {
    id: 'food_chicken_breast',
    name: 'Grilled Chicken Breast',
    region: 'Common',
    dietType: 'Non-Vegetarian',
    servingSize: '100g cooked',
    calories: 165,
    protein: 31.0,
    carbs: 0,
    fat: 3.6,
    fiber: 0
  },
  {
    id: 'food_white_rice',
    name: 'Cooked White Rice',
    region: 'Common',
    dietType: 'Vegan',
    servingSize: '1 cup (150g)',
    calories: 195,
    protein: 4.1,
    carbs: 42.5,
    fat: 0.4,
    fiber: 0.6
  },
  {
    id: 'food_paneer_raw',
    name: 'Low Fat Paneer',
    region: 'Common',
    dietType: 'Vegetarian',
    servingSize: '100g',
    calories: 180,
    protein: 18.0,
    carbs: 4.0,
    fat: 10.0,
    fiber: 0
  }
];
