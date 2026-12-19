import test from 'node:test'
import assert from 'node:assert/strict'
import { createNutrition, mealChoice, memberNutrition, nutritionSelection } from './nutritionJourney.js'
import { createMember, createResearchState, isResearchState, researchReducer } from './model.js'
import { clientReturnPath, isNutritionSelectionChange } from './navigation.js'

const today = '2026-12-16'
const ids = ['everyday', 'recreational', 'competitive', 'longevity', 'returning']
const legacyMeals = [
  { name: 'Breakfast', time: 'Before your morning routine', items: 'Idli with sambar and curd, or oats with milk and fruit', why: 'A practical start with carbohydrate and a protein-containing food.' },
  { name: 'Lunch', time: 'Your usual lunch break', items: 'Rice or roti, dal or chicken, vegetables, and curd', why: 'A familiar balanced meal you can adapt to your home kitchen.' },
  { name: 'Around training', time: 'If you are hungry before or after the gym', items: 'Banana and curd, or a paneer sandwich', why: 'Choose a familiar snack that sits comfortably; supplements are not required.' },
  { name: 'Dinner', time: 'Your usual evening meal', items: 'Roti, paneer or fish, dal, and vegetables', why: 'Keep meals consistent rather than compensating for a single workout.' },
]
function legacyMember(id) {
  const member = createMember(id, today)
  member.nutrition = {
    title: 'Fuel your training, practically',
    note: id === 'competitive'
      ? 'Keep familiar meals around training and competition. Discuss changes with your coach or qualified nutrition professional.'
      : 'Use regular meals that fit your preferences. These are sample meal ideas, not a medical or individualized dietary prescription.',
    meals: structuredClone(legacyMeals),
  }
  return member
}

test('all five clients own distinct nutrition guidance without invented macro or intake data', () => {
  const plans = ids.map(createNutrition)
  for (const key of ['title', 'note', 'focus', 'why']) assert.equal(new Set(plans.map(plan => plan[key])).size, 5)
  for (const [index, plan] of plans.entries()) {
    assert.equal(plan.meals.length, 4)
    assert.ok(Number.isInteger(plan.focusMeal) && plan.focusMeal >= 0 && plan.focusMeal < plan.meals.length)
    assert.match(plan.note, new RegExp(createMember(ids[index], today).name.split(' ')[0]))
    for (const meal of plan.meals) {
      for (const key of ['name', 'time', 'items', 'vegetarianItems', 'why']) assert.ok(meal[key].length, key)
      assert.doesNotMatch(meal.vegetarianItems, /\b(chicken|fish|egg|eggs)\b/i)
    }
    assert.equal(plan.targets, undefined)
    assert.equal(plan.compliance, undefined)
  }
  assert.throws(() => createNutrition('unknown'), /known nutrition persona/)
  const first = createNutrition('everyday')
  first.meals[0].items = 'Changed locally'
  assert.notEqual(createNutrition('everyday').meals[0].items, first.meals[0].items)
  assert.ok(isResearchState(JSON.parse(JSON.stringify(createResearchState(today)))))
})

test('untouched legacy fixtures get the personal presentation without rewriting saved state', () => {
  for (const id of ids) {
    const member = legacyMember(id)
    const before = structuredClone(member)
    assert.deepEqual(memberNutrition(member), createNutrition(id))
    assert.deepEqual(member, before)
    const state = createResearchState(today)
    state.members[id] = member
    assert.ok(isResearchState(state))
  }
  const reordered = legacyMember('everyday')
  reordered.nutrition.meals = reordered.nutrition.meals.map(({ why, items, time, name }) => ({ why, items, time, name }))
  assert.deepEqual(memberNutrition(reordered), createNutrition('everyday'))
})

test('custom coach notes, titles and meals are never replaced with newer persona fixtures', () => {
  const member = legacyMember('everyday')
  member.nutrition.note = 'Keep the meal pattern we agreed in person.'
  member.nutrition.title = 'My agreed routine'
  const before = structuredClone(member)
  const result = memberNutrition(member)
  assert.equal(result.note, before.nutrition.note)
  assert.equal(result.title, before.nutrition.title)
  assert.deepEqual(result.meals, before.nutrition.meals)
  assert.equal(result.why, member.goalWhy)
  assert.deepEqual(member, before)
  const customMeal = legacyMember('everyday')
  customMeal.nutrition.meals[0].items = 'The specific breakfast agreed with Ravi.'
  assert.equal(memberNutrition(customMeal).meals[0].items, customMeal.nutrition.meals[0].items)
  const state = researchReducer(createResearchState(today), { type: 'UPDATE_NUTRITION', memberId: 'everyday', patch: { note: 'Bring the agreed lunch on office days.' } })
  assert.equal(memberNutrition(state.members.everyday).note, 'Bring the agreed lunch on office days.')
  assert.match(state.members.everyday.messages.at(-1).text, /agreed lunch/)
})

test('vegetarian choices are authored alternatives, not string replacements or allergy guarantees', () => {
  const meal = createNutrition('everyday').meals[1]
  assert.equal(mealChoice(meal, 'all'), meal.items)
  assert.equal(mealChoice(meal, 'vegetarian'), meal.vegetarianItems)
  assert.equal(mealChoice({ items: 'A custom meal' }, 'vegetarian'), null)
  assert.equal(mealChoice(null, 'all'), null)
})

test('Nutrition URLs restore meal, food filter, guidance and the complete planner context', () => {
  const params = new URLSearchParams('view=reference&meal=2&food=vegetarian&topic=targets&section=guidance&refWeek=11&refDay=6&refMeal=3&refTopic=practical')
  assert.deepEqual(nutritionSelection(params, 4), {
    view: 'reference', meal: 2, food: 'vegetarian', topic: 'targets', section: 'guidance',
    reference: { week: 11, day: 6, meal: 3, guidance: 'practical' }, invalid: false,
  })
  assert.equal(clientReturnPath(`/experience/nutrition?${params}`), `/experience/nutrition?${params}`)
  assert.equal(nutritionSelection(new URLSearchParams(), 0).invalid, false)
})

test('invalid Nutrition selections are flagged instead of silently appearing valid', () => {
  for (const query of ['view=wrong', 'food=vegan', 'meal=4', 'meal=-1', 'meal=NaN', 'meal=1.5', 'meal=01', 'topic=wrong', 'section=wrong', 'refWeek=12', 'refDay=7', 'refMeal=9007199254740992', 'refTopic=wrong']) {
    assert.equal(nutritionSelection(new URLSearchParams(query), 4).invalid, true, query)
  }
  const member = createMember('everyday', today)
  member.nutrition.meals = []
  assert.deepEqual(memberNutrition(member).meals, [])
})

test('selection-only changes preserve Nutrition scroll but page and planner-section changes do not', () => {
  const previous = { pathname: '/experience/nutrition', search: '?view=meals&meal=0' }
  assert.ok(isNutritionSelectionChange(previous, { ...previous, search: '?view=meals&meal=2&food=vegetarian' }))
  assert.equal(isNutritionSelectionChange(previous, { ...previous, search: '?view=guidance' }), false)
  assert.equal(isNutritionSelectionChange(previous, { ...previous, search: '?view=meals&section=guidance' }), false)
  assert.equal(isNutritionSelectionChange(previous, { ...previous, pathname: '/coach' }), false)
  assert.equal(isNutritionSelectionChange(previous, previous), false)
  assert.equal(isNutritionSelectionChange(null, previous), false)
  const reference = { pathname: previous.pathname, search: '?view=reference&section=meals&refWeek=2' }
  assert.ok(isNutritionSelectionChange(reference, { ...reference, search: '?view=reference&section=meals&refWeek=4&refDay=3&refMeal=1' }))
})
