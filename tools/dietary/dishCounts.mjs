/**
 * Dish counts by diet for one dated menu: the Tier 1 dietary evidence in
 * dietary.md. Pure, no dependencies.
 *
 * Two counts per diet, never merged:
 * - marked: dishes the menu itself labels with the diet (its own words or
 *   symbols, captured as tags). This is what "N dishes marked vegan" means.
 * - likely: dishes the menu does not label, that strong clues suggest
 *   (dietInference.mjs). Published only as "likely", never as marked.
 *
 * A count is a fact about a document on a date. It promises nothing about
 * how a kitchen prepares food, cross-contact or allergens.
 */
import { likelyDietTags } from './dietInference.mjs'

const norm = (t) => String(t).trim().toUpperCase().replace(/[\s-]+/g, '_')

/** Diets the counts know about. Anything else a menu marks is counted as-is. */
export const DIETS = ['VEGAN', 'VEGETARIAN', 'GLUTEN_FREE', 'DAIRY_FREE', 'NUT_FREE', 'HALAL', 'KOSHER', 'SATTVIC', 'JAIN', 'PESCATARIAN']

/**
 * dishes: [{ name, description?, section?, tags? }]
 * menu:   { capturedOn: 'YYYY-MM-DD', source: 'url or description of the document' }
 */
export function countDishes(dishes, menu = {}) {
  if (!Array.isArray(dishes)) throw new TypeError('dishes must be an array')
  if (!menu.capturedOn || !/^\d{4}-\d{2}-\d{2}$/.test(menu.capturedOn)) {
    throw new TypeError('menu.capturedOn (YYYY-MM-DD) is required: a count is a fact about a dated document')
  }
  const marked = {}
  const likely = {}
  for (const d of dishes) {
    if (!d || typeof d.name !== 'string' || !d.name.trim()) continue
    const stated = [...new Set((d.tags ?? []).map(norm))]
    for (const t of stated) marked[t] = (marked[t] ?? 0) + 1
    const guessed = likelyDietTags({ name: d.name, description: d.description ?? null, section: d.section ?? null, stated })
    for (const t of guessed) likely[t] = (likely[t] ?? 0) + 1
  }
  const total = dishes.filter((d) => d && typeof d.name === 'string' && d.name.trim()).length
  return {
    tier: 1,
    kind: 'menu_dish_counts',
    menu: { capturedOn: menu.capturedOn, source: menu.source ?? null },
    totalDishes: total,
    marked: sortKeys(marked),
    likely: sortKeys(likely),
  }
}

/** One plain sentence for a diet, as dietary.md shows it. */
export function describe(counts, diet) {
  const d = norm(diet)
  const m = counts.marked[d] ?? 0
  const l = counts.likely[d] ?? 0
  const label = d.toLowerCase().replace(/_/g, '-')
  const parts = [`Menu from ${counts.menu.capturedOn} lists ${m} of ${counts.totalDishes} dishes marked ${label}`]
  if (l > 0) parts.push(`and ${l} more that are likely ${label} but not marked`)
  return parts.join(' ') + '.'
}

function sortKeys(o) {
  return Object.fromEntries(Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1)))
}
