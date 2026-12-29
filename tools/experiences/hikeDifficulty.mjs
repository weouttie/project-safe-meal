/**
 * Hike difficulty from length and elevation gain, using the published
 * Shenandoah National Park method (US National Park Service):
 *
 *   rating = sqrt(elevation gain in feet x 2 x length in miles)
 *
 *   < 50 easiest · 50-100 moderate · 100-150 moderately strenuous
 *   150-200 strenuous · > 200 very strenuous
 *
 * It's a rough guide to effort, not to danger: weather, surface, exposure
 * and your own fitness matter as much. A contributor's own rating is kept
 * next to this one, never in place of it.
 */
const FT_PER_M = 3.28084
const KM_PER_MI = 1.609344

export const LEVELS = ['easiest', 'moderate', 'moderately_strenuous', 'strenuous', 'very_strenuous']

export function hikeRating(lengthKm, elevationGainM) {
  if (!(lengthKm > 0) || !(elevationGainM >= 0)) return null
  return Math.sqrt(elevationGainM * FT_PER_M * 2 * (lengthKm / KM_PER_MI))
}

export function hikeDifficulty(lengthKm, elevationGainM) {
  const r = hikeRating(lengthKm, elevationGainM)
  if (r === null) return null
  if (r < 50) return 'easiest'
  if (r < 100) return 'moderate'
  if (r < 150) return 'moderately_strenuous'
  if (r < 200) return 'strenuous'
  return 'very_strenuous'
}
