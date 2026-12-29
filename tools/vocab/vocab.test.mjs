import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dietBadges, loadDiets, loadExperienceDetails, validateDiets, validateExperienceDetails } from './vocab.mjs'

test('the shared lists are valid', () => {
  assert.deepEqual(validateDiets(loadDiets()), [])
  assert.deepEqual(validateExperienceDetails(loadExperienceDetails()), [])
})

test('allergens, halal and kosher can never be guessable', () => {
  const doc = { diets: [{ id: 'GLUTEN_FREE', name: 'GF', kind: 'allergen', abbr: 'GF', guessable: true, status: 'active' }] }
  assert.match(validateDiets(doc)[0], /never guessed/)
})

test('marked is colour, likely is grey, and only for guessable diets', () => {
  const badges = dietBadges({ marked: { VEGAN: 2 }, likely: { VEGETARIAN: 4, GLUTEN_FREE: 3 } })
  assert.deepEqual(badges.map((b) => [b.id, b.state]), [['VEGAN', 'marked'], ['VEGETARIAN', 'likely']])
})

test('an owner or certification statement shows as marked; marked beats likely', () => {
  const badges = dietBadges({ marked: {}, likely: { VEGAN: 1 }, stated: ['HALAL', 'VEGAN'] })
  assert.deepEqual(badges.map((b) => [b.id, b.state]), [['VEGAN', 'marked'], ['HALAL', 'marked']])
})

test('proposed diets are not shown until accepted', () => {
  assert.deepEqual(dietBadges({ marked: { PLANT_FORWARD: 3 } }), [])
})
