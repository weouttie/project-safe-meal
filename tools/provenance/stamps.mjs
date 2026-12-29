/**
 * Per-field provenance stamps (provenance.md). Pure, no dependencies.
 *
 * A record keeps one stamp per field it holds:
 *   stamps = { "hours": { src: "witness", at: "2027-01-10T12:00:00Z", h: "3f2a9c01b7d4" }, ... }
 * - src: who wrote the value (a source name, e.g. "import:overture", "witness", "owner").
 * - at:  when.
 * - h:   a fingerprint of the exact value written.
 *
 * Three rules:
 * 1. Ownership. A writer may overwrite a field only when the field is
 *    empty, or when the stamp is still valid (its fingerprint matches the
 *    current value) and the writer ranks at least as high as the stamp's
 *    source. A value whose fingerprint no longer matches was changed by
 *    someone else since, so it is theirs now: automated writers leave it.
 * 2. Merge. A writer replaces stamps only for the fields it actually wrote.
 *    Every other writer's stamps stay exactly as they were. (A re-import
 *    that rewrote all stamps would erase everyone else's provenance.)
 * 3. Retraction. A value an automated source wrote goes away when that same
 *    source has read again since and no longer states it, but only while
 *    the value is still the one it wrote.
 */
import { createHash } from 'node:crypto'

/** Stable JSON: object keys sorted at every level, so equal values fingerprint equally. */
export function stableJson(v) {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(',')}]`
  if (v && typeof v === 'object') {
    return `{${Object.keys(v)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${stableJson(v[k])}`)
      .join(',')}}`
  }
  return JSON.stringify(v ?? null)
}

/** 12 hex characters of SHA-1 over the stable JSON of a value. */
export function fingerprint(v) {
  return createHash('sha1').update(stableJson(v)).digest('hex').slice(0, 12)
}

export function isEmpty(v) {
  if (v == null) return true
  if (typeof v === 'string') return v.trim() === ''
  if (Array.isArray(v)) return v.length === 0
  if (typeof v === 'object') return Object.keys(v).length === 0
  return false
}

export function stamp(src, at, value) {
  return { src, at, h: fingerprint(value) }
}

/** True when the stamp still describes the current value. */
export function stampValid(current, s) {
  return !!s && s.h === fingerprint(current)
}

/**
 * Rule 1. rank maps source names to numbers (higher wins); a source missing
 * from rank never overwrites a non-empty field it does not own.
 */
export function mayOverwrite(current, s, src, rank) {
  if (isEmpty(current)) return true
  if (!stampValid(current, s)) return false
  const mine = rank[src]
  const theirs = rank[s.src]
  if (mine === undefined) return false
  if (s.src === src) return true
  return theirs !== undefined && mine >= theirs
}

/**
 * Rule 2. Apply one writer's values to a record and its stamps.
 * Returns { record, stamps, written, skipped }; the inputs are not changed.
 */
export function applyWrite({ record, stamps }, { src, at, values, rank }) {
  const nextRecord = { ...record }
  const nextStamps = { ...stamps }
  const written = []
  const skipped = []
  for (const [field, value] of Object.entries(values)) {
    if (isEmpty(value)) continue
    if (!mayOverwrite(record[field], stamps[field], src, rank)) {
      skipped.push(field)
      continue
    }
    nextRecord[field] = value
    nextStamps[field] = stamp(src, at, value)
    written.push(field)
  }
  return { record: nextRecord, stamps: nextStamps, written, skipped }
}

/**
 * Rule 3. Should the value in `field` go? Only when it is still the one the
 * stamp's source wrote, and that same source has read again since without
 * stating the field. reads: [{ src, at, values: { field: value } }]
 */
export function retracted(field, current, s, reads) {
  if (isEmpty(current) || !stampValid(current, s)) return false
  return reads.some((r) => r.src === s.src && r.at > s.at && isEmpty(r.values?.[field]))
}
