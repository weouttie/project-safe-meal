import { test } from 'node:test'
import assert from 'node:assert/strict'
import { applyWrite, fingerprint, mayOverwrite, retracted, stamp, stableJson } from './stamps.mjs'

const rank = { 'import:overture': 1, website: 2, witness: 3, owner: 4 }

test('fingerprints ignore key order', () => {
  assert.equal(stableJson({ b: 1, a: [2, { d: 1, c: 2 }] }), '{"a":[2,{"c":2,"d":1}],"b":1}')
  assert.equal(fingerprint({ a: 1, b: 2 }), fingerprint({ b: 2, a: 1 }))
  assert.match(fingerprint('x'), /^[0-9a-f]{12}$/)
})

test('an empty field can always be written', () => {
  assert.equal(mayOverwrite(null, undefined, 'import:overture', rank), true)
})

test('a value someone changed since is theirs: no automated overwrite', () => {
  const s = stamp('import:overture', '2027-01-01', '9am-5pm')
  assert.equal(mayOverwrite('8am-4pm', s, 'website', rank), false)
})

test('a higher source may replace a lower one, not the other way round', () => {
  const s = stamp('import:overture', '2027-01-01', '9am-5pm')
  assert.equal(mayOverwrite('9am-5pm', s, 'witness', rank), true)
  const w = stamp('witness', '2027-01-02', '9am-6pm')
  assert.equal(mayOverwrite('9am-6pm', w, 'import:overture', rank), false)
})

test('a re-import only touches stamps for fields it wrote', () => {
  let state = { record: {}, stamps: {} }
  state = applyWrite(state, { src: 'import:overture', at: '2027-01-01', values: { name: 'Joe Cafe', hours: '9-5' }, rank })
  state = applyWrite(state, { src: 'website', at: '2027-01-02', values: { phone: '+1 555 0100' }, rank })
  const before = state.stamps.phone
  state = applyWrite(state, { src: 'import:overture', at: '2027-02-01', values: { name: 'Joe Cafe', hours: '9-6' }, rank })
  assert.deepEqual(state.stamps.phone, before)
  assert.equal(state.record.hours, '9-6')
  assert.deepEqual(state.written, ['name', 'hours'])
})

test("a witness's fix survives the next import", () => {
  let state = { record: {}, stamps: {} }
  state = applyWrite(state, { src: 'import:overture', at: '2027-01-01', values: { city: 'New York' }, rank })
  state = applyWrite(state, { src: 'witness', at: '2027-01-05', values: { city: 'Flushing' }, rank })
  state = applyWrite(state, { src: 'import:overture', at: '2027-02-01', values: { city: 'New York' }, rank })
  assert.equal(state.record.city, 'Flushing')
  assert.deepEqual(state.skipped, ['city'])
})

test('retraction only when the same source re-read without it, and the value is still its own', () => {
  const s = stamp('website', '2027-01-01', 'Outdoor seating')
  const reread = [{ src: 'website', at: '2027-02-01', values: {} }]
  assert.equal(retracted('amenity', 'Outdoor seating', s, reread), true)
  assert.equal(retracted('amenity', 'Patio', s, reread), false)
  assert.equal(retracted('amenity', 'Outdoor seating', s, [{ src: 'witness', at: '2027-02-01', values: {} }]), false)
})
