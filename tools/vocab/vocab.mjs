/**
 * The shared lists in vocab/: diets and experience details. Validation,
 * plus the badge rule apps use to show diet icons. No dependencies.
 */
import { readFileSync } from 'node:fs'

const root = new URL('../../vocab/', import.meta.url)
export const loadDiets = () => JSON.parse(readFileSync(new URL('diets.json', root), 'utf8'))
export const loadExperienceDetails = () => JSON.parse(readFileSync(new URL('experience-details.json', root), 'utf8'))

const ID = /^[A-Z][A-Z0-9_]*$/
const DETAIL_ID = /^[a-z][a-z0-9_]*$/
const NEVER_GUESSED = new Set(['HALAL', 'KOSHER'])

/** Problems in diets.json, as strings; empty when valid. */
export function validateDiets(doc) {
  const out = []
  const ids = new Set()
  for (const d of doc.diets ?? []) {
    if (!ID.test(d.id ?? '')) out.push(`bad id: ${d.id}`)
    if (ids.has(d.id)) out.push(`duplicate id: ${d.id}`)
    ids.add(d.id)
    if (!d.name) out.push(`${d.id}: missing name`)
    if (!['lifestyle', 'medical', 'allergen', 'religious'].includes(d.kind)) out.push(`${d.id}: bad kind ${d.kind}`)
    if (!d.icon && !d.abbr) out.push(`${d.id}: needs an icon or an abbr`)
    if (!['active', 'proposed', 'retired'].includes(d.status)) out.push(`${d.id}: bad status ${d.status}`)
    if (d.guessable && (d.kind === 'allergen' || NEVER_GUESSED.has(d.id))) out.push(`${d.id}: allergens, halal and kosher are never guessed`)
  }
  for (const d of doc.diets ?? []) for (const i of d.implies ?? []) if (!ids.has(i)) out.push(`${d.id}: implies unknown ${i}`)
  return out
}

/** Problems in experience-details.json, as strings; empty when valid. */
export function validateExperienceDetails(doc) {
  const out = []
  const groups = new Set((doc.groups ?? []).map((g) => g.id))
  const ids = new Set()
  for (const d of doc.details ?? []) {
    if (!DETAIL_ID.test(d.id ?? '')) out.push(`bad id: ${d.id}`)
    if (ids.has(d.id)) out.push(`duplicate id: ${d.id}`)
    ids.add(d.id)
    if (!groups.has(d.group)) out.push(`${d.id}: unknown group ${d.group}`)
    if (!['flag', 'level', 'number', 'text'].includes(d.type)) out.push(`${d.id}: bad type ${d.type}`)
    if (d.type === 'level' && !(Array.isArray(d.values) && d.values.length >= 2)) out.push(`${d.id}: a level needs 2+ values`)
    if (d.type === 'number' && !d.unit) out.push(`${d.id}: a number needs a unit`)
    if (!(d.recheckMonths > 0)) out.push(`${d.id}: needs recheckMonths`)
    if (!['active', 'proposed', 'retired'].includes(d.status)) out.push(`${d.id}: bad status ${d.status}`)
  }
  return out
}

/**
 * Diet badges for one place, from Tier 1 counts (tools/dietary) and any
 * owner or certification statements. state 'marked' = colour, 'likely' =
 * grey. A 'likely' badge appears only for guessable diets, and never when
 * the same diet is marked. Proposed and retired diets are not shown.
 *
 * evidence: { marked: { VEGAN: 3 }, likely: { VEGETARIAN: 5 }, stated: ['HALAL'] }
 */
export function dietBadges(evidence, doc = loadDiets()) {
  const marked = new Set([...Object.keys(evidence?.marked ?? {}).filter((k) => evidence.marked[k] > 0), ...(evidence?.stated ?? [])])
  const likely = new Set(Object.keys(evidence?.likely ?? {}).filter((k) => evidence.likely[k] > 0))
  const out = []
  for (const d of doc.diets) {
    if (d.status !== 'active') continue
    const base = { id: d.id, name: d.name, icon: d.icon, abbr: d.abbr }
    if (marked.has(d.id)) out.push({ ...base, state: 'marked' })
    else if (d.guessable && likely.has(d.id)) out.push({ ...base, state: 'likely' })
  }
  return out
}
