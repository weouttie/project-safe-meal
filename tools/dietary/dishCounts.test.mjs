import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countDishes, describe } from './dishCounts.mjs'
import { likelyDietTags } from './dietInference.mjs'

const menu = { capturedOn: '2027-01-10', source: 'https://example.com/menu.pdf' }

test('marked and likely are counted separately', () => {
  const c = countDishes(
    [
      { name: 'Chana masala', tags: ['vegan'] },
      { name: 'Tofu stir fry' },
      { name: 'Chicken tikka' },
      { name: 'Paneer tikka' },
    ],
    menu,
  )
  assert.equal(c.totalDishes, 4)
  assert.deepEqual(c.marked, { VEGAN: 1 })
  assert.equal(c.likely.VEGAN, 1) // tofu, unmarked
  assert.equal(c.likely.VEGETARIAN, 2) // tofu + paneer
  assert.equal(c.tier, 1)
})

test('a meat word rules out every guess; dairy rules out vegan', () => {
  assert.deepEqual(likelyDietTags({ name: 'Falafel with chicken' }), [])
  assert.deepEqual(likelyDietTags({ name: 'Paneer tikka' }), ['VEGETARIAN'])
})

test('never guesses gluten-free or allergens', () => {
  const c = countDishes([{ name: 'Rice noodles with vegetables' }], menu)
  assert.equal(c.likely.GLUTEN_FREE, undefined)
  assert.equal(c.likely.NUT_FREE, undefined)
})

test('a count needs a dated document', () => {
  assert.throws(() => countDishes([], {}), /capturedOn/)
})

test('the sentence says marked and likely plainly', () => {
  const c = countDishes([{ name: 'Chana masala', tags: ['vegan'] }, { name: 'Tofu bowl' }], menu)
  assert.equal(describe(c, 'vegan'), 'Menu from 2027-01-10 lists 1 of 2 dishes marked vegan and 1 more that are likely vegan but not marked.')
})
