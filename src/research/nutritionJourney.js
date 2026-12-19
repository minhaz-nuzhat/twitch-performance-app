const profiles = {
  everyday: {
    focusMeal: 1,
    title: 'Make regular meals fit your workday',
    note: 'Meera, keep lunch in the plan even on busy office days. A packed meal or a familiar canteen option is enough to start; we can work around your actual routine.',
    focus: 'Choose a reliable lunch for your busiest day.',
    why: 'Regular meals support your gym routine without turning every working day into a food-tracking task.',
    meals: [
      ['Breakfast', 'Before the workday', 'Idli, sambar and curd', 'Oats with milk or a suitable fortified alternative, and fruit', 'Choose something familiar that you can repeat on office mornings.'],
      ['Lunch', 'Your lunch break', 'Rice or roti, dal, vegetables and curd; chicken is another option', 'Rice or roti, dal, vegetables and curd', 'A familiar canteen or packed meal is easier to sustain than skipping lunch.'],
      ['Around training', 'If you need a snack around the gym', 'Banana and curd, or an egg sandwich', 'Banana and curd, or a paneer sandwich', 'Choose a familiar snack that feels comfortable; a supplement is not required.'],
      ['Dinner', 'Your usual evening meal', 'Roti, vegetables and dal, with paneer or fish', 'Roti, vegetables, dal and paneer', 'Return to your regular meal rather than compensating for a single workout.'],
    ],
  },
  recreational: {
    focusMeal: 2,
    title: 'Fuel the gym and weekend badminton',
    note: 'Rohan, plan around Sunday doubles as well as the gym. Keep a familiar snack in your kit so a late finish does not mean missing your next meal.',
    focus: 'Plan what you will eat around your next game.',
    why: 'Your routine includes both gym sessions and recreational sport, so practical food access matters as much as the meal itself.',
    meals: [
      ['Breakfast', 'Before your day gets busy', 'Poha with curd, or eggs on toast with fruit', 'Poha with curd, or paneer on toast with fruit', 'A repeatable breakfast makes it easier to arrive at training having eaten.'],
      ['Lunch', 'Your usual lunch break', 'Rice, dal, vegetables and chicken or curd', 'Rice, dal, vegetables and curd', 'Keep a familiar main meal rather than trying a new routine on game day.'],
      ['Around training', 'Around the gym or weekend game', 'A banana and an egg sandwich', 'A banana and a paneer sandwich', 'Pack something familiar when a game could push your usual meal later.'],
      ['Dinner', 'After your evening activities', 'Roti or rice, vegetables and fish or dal', 'Roti or rice, vegetables and dal', 'Have your usual meal when you return; the game does not need a special reward or restriction.'],
    ],
  },
  competitive: {
    focusMeal: 2,
    title: 'Keep fueling familiar around cricket',
    note: 'Arjun, use familiar meals around nets, strength sessions and matches. Flag any travel or match-timing changes so we can coordinate your fueling with a qualified nutrition professional.',
    focus: 'Check food access for your next nets or match day.',
    why: 'Your cricket schedule can change meal timing. Planning familiar choices is more useful than experimenting just before competition.',
    meals: [
      ['Breakfast', 'Before your training-day routine', 'Oats with milk and banana, with eggs if preferred', 'Oats with milk or a suitable fortified alternative, banana and curd', 'Choose foods you already tolerate; match day is not the time to test unfamiliar foods.'],
      ['Lunch', 'Around your agreed training schedule', 'Rice, dal, vegetables and chicken or paneer', 'Rice, dal, vegetables and paneer', 'Coordinate meal timing and portions with the nutrition professional supporting your cricket schedule.'],
      ['Around training', 'As agreed for nets, the gym or a match', 'A familiar sandwich and fruit', 'A familiar paneer sandwich and fruit', 'Check that you can access your planned food at the venue; the appropriate amount depends on the session.'],
      ['Dinner', 'Your usual evening recovery meal', 'Rice or roti, vegetables and fish or dal', 'Rice or roti, vegetables, dal and curd', 'Keep your normal meal routine after training, and discuss recovery needs rather than guessing new targets.'],
    ],
  },
  longevity: {
    focusMeal: 0,
    title: 'Keep meals simple and dependable',
    note: 'Kavita, keep familiar meals around your walks and gym visits. Let us know about changes in appetite or any dietary instructions from your clinician so the right professional can advise.',
    focus: 'Choose meals you enjoy and can prepare regularly.',
    why: 'A dependable eating routine fits your goal of staying active for walks, travel and family life.',
    meals: [
      ['Breakfast', 'At your usual breakfast time', 'Idli with sambar and curd', 'Oats with milk or a suitable fortified alternative, and fruit', 'Choose a familiar breakfast you enjoy rather than changing everything for gym days.'],
      ['Lunch', 'Your usual midday meal', 'Roti, dal, cooked vegetables and curd; fish if preferred', 'Roti, dal, cooked vegetables and curd', 'Keep everyday preparation manageable and follow any existing clinical dietary guidance.'],
      ['Around training', 'If you are hungry around a walk or gym visit', 'Fruit and curd, or toast with an egg', 'Fruit and curd, or toast with paneer', 'A familiar option can fit around activity without becoming an extra compulsory meal.'],
      ['Dinner', 'Your usual evening meal', 'Vegetable khichdi and curd', 'Roti, dal and cooked vegetables', 'Choose an enjoyable, practical evening meal that fits your established routine.'],
    ],
  },
  returning: {
    focusMeal: 2,
    title: 'Rebuild the meal routine, too',
    note: 'Dev, there is no need to compensate for time away from training. Start with regular meals and tell us if discomfort, appetite or medical advice affects what feels manageable.',
    focus: 'Make your next gym day easy to eat around.',
    why: 'Rebuilding a routine works better with familiar meals than with a sudden restrictive diet or supplement stack.',
    meals: [
      ['Breakfast', 'Before your normal morning routine', 'Poha and curd, or eggs and toast', 'Poha and curd, or paneer and toast', 'Choose a breakfast that already fits your day while you rebuild the gym habit.'],
      ['Lunch', 'Your usual lunch break', 'Rice or roti, dal, vegetables and chicken or curd', 'Rice or roti, dal, vegetables and curd', 'Regular meals do not need to be earned by completing a workout.'],
      ['Around training', 'If you need a snack around your session', 'Fruit and curd, or an egg sandwich', 'Fruit and curd, or a paneer sandwich', 'Keep the choice familiar and comfortable; ask for help if symptoms affect eating or training.'],
      ['Dinner', 'Your usual evening meal', 'Rice, dal and vegetables, with fish if preferred', 'Rice, dal, vegetables and curd', 'Return to your regular evening routine rather than trying to make up for missed training.'],
    ],
  },
}

export function createNutrition(personaId) {
  const profile = profiles[personaId]
  if (!profile) throw new Error('Choose a known nutrition persona.')
  return {
    version: 2, title: profile.title, note: profile.note, focus: profile.focus, why: profile.why, focusMeal: profile.focusMeal,
    meals: profile.meals.map(([name, time, items, vegetarianItems, why]) => ({ name, time, items, vegetarianItems, why })),
  }
}

const legacyMeals = [
  { name: 'Breakfast', time: 'Before your morning routine', items: 'Idli with sambar and curd, or oats with milk and fruit', why: 'A practical start with carbohydrate and a protein-containing food.' },
  { name: 'Lunch', time: 'Your usual lunch break', items: 'Rice or roti, dal or chicken, vegetables, and curd', why: 'A familiar balanced meal you can adapt to your home kitchen.' },
  { name: 'Around training', time: 'If you are hungry before or after the gym', items: 'Banana and curd, or a paneer sandwich', why: 'Choose a familiar snack that sits comfortably; supplements are not required.' },
  { name: 'Dinner', time: 'Your usual evening meal', items: 'Roti, paneer or fish, dal, and vegetables', why: 'Keep meals consistent rather than compensating for a single workout.' },
]

export function memberNutrition(member) {
  const saved = member.nutrition
  const legacyNote = member.id === 'competitive'
    ? 'Keep familiar meals around training and competition. Discuss changes with your coach or qualified nutrition professional.'
    : 'Use regular meals that fit your preferences. These are sample meal ideas, not a medical or individualized dietary prescription.'
  const legacy = { title: 'Fuel your training, practically', note: legacyNote, meals: legacyMeals }
  const sameMeals = saved.meals.length === legacy.meals.length && saved.meals.every((meal, index) =>
    Object.keys(meal).length === 4 && ['name', 'time', 'items', 'why'].every(key => meal[key] === legacy.meals[index][key]))
  if (Object.keys(saved).length === 3 && saved.title === legacy.title && saved.note === legacy.note && sameMeals) return createNutrition(member.id)
  return { ...saved, focus: saved.focus || 'Choose a meal you want to make easier this week.', why: saved.why || member.goalWhy }
}

export function mealChoice(meal, food) {
  if (!meal) return null
  return food === 'vegetarian' ? meal.vegetarianItems || null : meal.items
}

export function nutritionSelection(params, mealCount) {
  let invalid = false
  const choice = (key, values, fallback) => {
    const raw = params.get(key)
    if (raw === null) return fallback
    if (values.includes(raw)) return raw
    invalid = true
    return fallback
  }
  const integer = (key, max) => {
    const raw = params.get(key)
    if (raw === null) return 0
    if (/^(0|[1-9]\d*)$/.test(raw) && Number(raw) <= max) return Number(raw)
    invalid = true
    return 0
  }
  return {
    view: choice('view', ['overview', 'meals', 'guidance', 'reference'], 'overview'),
    food: choice('food', ['all', 'vegetarian'], 'all'),
    meal: integer('meal', Math.max(0, mealCount - 1)),
    topic: choice('topic', ['timing', 'hydration', 'targets', 'support'], 'timing'),
    section: choice('section', ['plan', 'meals', 'guidance'], 'plan'),
    reference: {
      week: integer('refWeek', 11), day: integer('refDay', 6), meal: integer('refMeal', Number.MAX_SAFE_INTEGER),
      guidance: choice('refTopic', ['hydration', 'note', 'why', 'practical'], 'hydration'),
    },
    invalid,
  }
}
