import test, { after, before } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createElement } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server.js'
import { createServer } from 'vite'
import { createResearchState, researchReducer } from './model.js'

const today = '2026-12-22'
const readiness = { sleep: 3, energy: 3, mood: 3, stress: 3, soreness: 3 }
let server
let MemberWorkout
let cacheDir

before(async () => {
  cacheDir = await mkdtemp(join(tmpdir(), 'twitch-workout-rendering-'))
  server = await createServer({
    cacheDir,
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, watch: null },
    appType: 'custom',
    logLevel: 'error',
  })
  const workoutModule = await server.ssrLoadModule('/src/research/Workout.jsx')
  MemberWorkout = workoutModule.MemberWorkout
})

after(async () => {
  await server?.close()
  if (cacheDir) await rm(cacheDir, { recursive: true, force: true })
})

function finishState(memberId, mode) {
  let state = createResearchState(today)
  const update = (type, fields = {}) => {
    state = researchReducer(state, { type, memberId, ...fields })
  }
  update('START_WORKOUT', { readiness })
  const exercises = state.members[memberId].workout.snapshot.exercises
  for (const [index, exercise] of exercises.entries()) {
    for (let setIndex = 0; setIndex < exercise.sets; setIndex += 1) {
      if (mode === 'complete' || mode === 'partial' && index === 0 && setIndex === 0) {
        update('UPDATE_LOG', {
          exerciseId: exercise.id,
          setIndex,
          patch: { reps: String(exercise.reps), load: String(exercise.load), done: true },
        })
      }
    }
  }
  update('SET_WORKOUT', {
    patch: { draft: { ...state.members[memberId].workout.draft, panel: 'finish', effort: 'moderate', note: 'Fictional finish-screen check.' } },
  })
  return state
}

function renderWorkout(member) {
  return renderToString(createElement(StaticRouter, { location: '/experience/training/session' },
    createElement(MemberWorkout, { member, today, dispatch: () => assert.fail('Rendering must not change the workout') })))
}

for (const memberId of ['everyday', 'recreational', 'competitive', 'longevity', 'returning']) {
  for (const mode of ['empty', 'partial', 'complete']) {
    test(`${memberId}: Finish renders with ${mode} sets and keeps the return-to-sets action when unfinished`, () => {
      const state = finishState(memberId, mode)
      const member = state.members[memberId]
      const original = structuredClone(member)
      const html = renderWorkout(member)
      const text = html.replace(/<[^>]*>/g, '')
      assert.match(text, /How did that feel\?/)
      assert.match(text, mode === 'complete' ? /Save completed workout/ : /Save partial workout/)
      assert.equal(text.includes('Return to sets'), mode !== 'complete')
      assert.deepEqual(member, original)
    })
  }
  for (const mode of ['partial', 'complete']) {
    test(`${memberId}: saved ${mode} workout renders its summary, actual entries and history exit`, () => {
      let state = finishState(memberId, mode)
      state = researchReducer(state, {
        type: 'FINISH_WORKOUT', memberId, at: `${today}T12:00:00Z`,
        feedback: { effort: 'moderate', note: 'Fictional finish-screen check.', discomfort: false },
      })
      const member = state.members[memberId]
      const original = structuredClone(member)
      const html = renderWorkout(member)
      assert.match(html, mode === 'complete' ? /Session complete/ : /Partial session saved/)
      assert.match(html, /Saved exercise/)
      assert.match(html, /Review saved workout/)
      assert.match(html, /Fictional finish-screen check\./)
      assert.doesNotMatch(html, /How did that feel\?/)
      const firstSet = Object.values(member.workout.logs)[0][0]
      assert.ok(html.replace(/<[^>]*>/g, '').includes(`${firstSet.reps} reps \u00b7 ${firstSet.load} kg`))
      assert.deepEqual(member, original)
    })
  }
}
