# Shared lists

The lists that make Project Safe Meal's data detailed and comparable. Anyone can propose an addition with the **Propose a diet or detail** issue form. A new entry starts as `proposed` and becomes `active` once a maintainer accepts it and at least 3 people have used it.

| File | What's in it |
|---|---|
| [diets.json](diets.json) | Diets and restrictions: lifestyle, medical, allergen and religious |
| [experience-details.json](experience-details.json) | Details for experiences: getting there, facilities, accessibility, things to do, hikes, conditions |

`npm test` checks both files, and runs on every pull request, so a bad entry shows up before it's merged.

## Diet icons: colour and grey

Each diet has an [Ionicons](https://ionic.io/ionicons) name (MIT), or a short abbreviation where no icon fits (GF, DF, H, K...).

| How it looks | State | When |
|---|---|---|
| **In colour** | `marked` | The menu marks it, the owner states it, or a certification was checked in the certifier's own register |
| **In grey** | `likely` | Not marked, but strong clues on the menu suggest it. Only for diets with `guessable: true` (vegan, vegetarian, sattvic) |
| Not shown | `none` | No evidence |

- **Allergens, halal and kosher are never grey.** They're either marked from evidence, or not shown at all. The tests enforce this.
- Colour means "a document or a person states this", never "safe". The honesty rules in [dietary.md](../dietary.md) apply to every badge.

The rule is in [tools/vocab/vocab.mjs](../tools/vocab/vocab.mjs) (`dietBadges`), so every app shows the same thing.

## Experience details

Each detail has a type:
- `flag`: yes, no or unknown;
- `level`: one of a few named values, e.g. parking is none, street, free lot or paid lot;
- `number`: with a unit;
- `text`.

Every value carries its provenance stamp and expires after `recheckMonths`, so a "yes" from three years ago shows as "not checked lately".

**Hike difficulty** is worked out from length and elevation gain with the US National Park Service's published Shenandoah method ([tools/experiences/hikeDifficulty.mjs](../tools/experiences/hikeDifficulty.mjs)):

| Level | Rating |
|---|---|
| Easiest | under 50 |
| Moderate | 50 to 100 |
| Moderately strenuous | 100 to 150 |
| Strenuous | 150 to 200 |
| Very strenuous | over 200 |

A contributor's own rating is kept next to the computed one, never in place of it. Difficulty is about effort, not danger.
