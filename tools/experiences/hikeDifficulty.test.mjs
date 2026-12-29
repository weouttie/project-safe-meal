import { test } from 'node:test'
import assert from 'node:assert/strict'
import { hikeDifficulty, hikeRating } from './hikeDifficulty.mjs'

test('flat short walk is easiest', () => {
  assert.equal(hikeDifficulty(2, 20), 'easiest')
})

test('bands follow the published thresholds', () => {
  // 4 mi with 1000 ft gain: sqrt(1000*2*4) = 89.4 -> moderate
  assert.equal(hikeDifficulty(4 * 1.609344, 1000 / 3.28084), 'moderate')
  // 8 mi with 2500 ft: sqrt(40000) = 200 -> very strenuous (200 is not < 200)
  assert.equal(hikeDifficulty(8 * 1.609344, 2500 / 3.28084), 'very_strenuous')
  assert.ok(Math.abs(hikeRating(8 * 1.609344, 2500 / 3.28084) - 200) < 1e-9)
})

test('missing numbers give no rating', () => {
  assert.equal(hikeDifficulty(0, 100), null)
  assert.equal(hikeDifficulty(5, undefined), null)
})
