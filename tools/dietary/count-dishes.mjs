#!/usr/bin/env node
/**
 * Count dishes by diet for one dated menu.
 *
 *   node tools/dietary/count-dishes.mjs menu.json
 *
 * menu.json: { "capturedOn": "2027-01-10", "source": "https://example.com/menu.pdf",
 *              "dishes": [ { "name": "Chana masala", "section": "Mains", "tags": ["vegan"] }, ... ] }
 * Prints the Tier 1 evidence record (FORMAT.md) and one sentence per diet.
 */
import { readFileSync } from 'node:fs'
import { countDishes, describe } from './dishCounts.mjs'

const file = process.argv[2]
if (!file) {
  console.error('usage: node tools/dietary/count-dishes.mjs menu.json')
  process.exit(2)
}
const menu = JSON.parse(readFileSync(file, 'utf8'))
const counts = countDishes(menu.dishes ?? [], { capturedOn: menu.capturedOn, source: menu.source })
console.log(JSON.stringify(counts, null, 2))
for (const diet of new Set([...Object.keys(counts.marked), ...Object.keys(counts.likely)])) {
  console.error(describe(counts, diet))
}
