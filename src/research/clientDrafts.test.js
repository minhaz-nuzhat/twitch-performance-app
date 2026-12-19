import test from 'node:test'
import assert from 'node:assert/strict'
import { readMessageDraft, saveMessageDraft } from './clientDrafts.js'
import { clientMenuItems, clientReturnPath, isClientMenuChange, memberSections, workoutPath } from './navigation.js'

test('the complete directory keeps 18 unique direct destinations with safe internal returns', () => {
  assert.equal(clientMenuItems.length, 18)
  assert.equal(new Set(clientMenuItems.map(item => item.path)).size, clientMenuItems.length)
  clientMenuItems.forEach(item => assert.equal(clientReturnPath(item.path), item.path))
  assert.deepEqual(memberSections.map(item => item.label), ['Today', 'Train', 'Progress', 'Nutrition', 'Assessment'])
})

test('client returns retain task selections but reject external and unsupported destinations', () => {
  assert.equal(clientReturnPath(`${workoutPath}?guide=session%3Asquat`), `${workoutPath}?guide=session%3Asquat`)
  assert.equal(clientReturnPath('/experience/progress?view=trends&metric=walk'), '/experience/progress?view=trends&metric=walk')
  for (const value of ['https://example.com', '//example.com', '/experience-fake', '/experience/progress/outside', '/experience\\outside', '/trainer', undefined]) {
    assert.equal(clientReturnPath(value, '/experience/nutrition'), '/experience/nutrition')
  }
})

test('opening and closing the menu is a query overlay, not a new workout or task', () => {
  const page = { pathname: workoutPath, search: '?context=demo' }
  const menu = { ...page, search: '?context=demo&menu=open' }
  assert.equal(isClientMenuChange(page, menu), true)
  assert.equal(isClientMenuChange(menu, page), true)
  assert.equal(isClientMenuChange(page, { ...menu, search: '?context=other&menu=open' }), false)
  assert.equal(isClientMenuChange(page, { ...menu, pathname: '/experience/nutrition' }), false)
})

test('unsent message drafts survive revisits and remain member-scoped', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) }
  saveMessageDraft(storage, 'everyday', 'Please watch my next set.')
  assert.equal(readMessageDraft(storage, 'everyday'), 'Please watch my next set.')
  assert.equal(readMessageDraft(storage, 'competitive'), '')
  saveMessageDraft(storage, 'everyday', '')
  assert.equal(readMessageDraft(storage, 'everyday'), '')
  assert.throws(() => saveMessageDraft(storage, 'everyday', 'x'.repeat(2001)), /2,000/)
})

test('storage failures propagate for visible reporting instead of pretending a draft was saved', () => {
  const storage = { getItem: () => { throw new Error('Storage unavailable') }, setItem: () => { throw new Error('Storage full') } }
  assert.throws(() => readMessageDraft(storage, 'everyday'), /Storage unavailable/)
  assert.throws(() => saveMessageDraft(storage, 'everyday', 'Question'), /Storage full/)
})
