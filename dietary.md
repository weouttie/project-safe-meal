# Dietary evidence

> **We never publish:** "celiac safe", "allergy safe", "nut-free kitchen", or "certified halal" or "certified kosher" claimed on our own say-so, or any guarantee of safety. Kitchens change. Always tell the restaurant about your allergy or celiac disease.

Dietary information is published by **evidence tier**. The tier is always shown with the fact, and tiers are never merged into one badge or score.

| Tier | What it is | How it's shown |
|---|---|---|
| 1. Documented | A dated menu with a counted number of dishes marked vegan, gluten-free, etc. Or a certification we checked in the certifying agency's own register, with its scope and expiry. | As a fact about the document: "Menu from 2027-01-10 lists 14 dishes marked vegan." |
| 2. Owner statement | The owner says, for example, that they have a separate prep area or a dedicated fryer. | As the owner's dated statement, never as a verified badge. It lapses after 6 months unless re-confirmed. |
| 3. Visitors' reports | At least 3 independent reports from people who ate there. | Always with both counts and the date: "12 visitors with celiac reported no symptoms; 2 reported getting sick; last report 2027-01-02." |
| 4. Inferred | Dishes a dated menu doesn't label, but whose wording or menu section strongly suggests a diet (for example a "tofu stir-fry" with no meat or fish word, or a dish listed under a "Vegetarian" heading). Only for Vegan, Vegetarian and Sattvic, the diets marked `guessable` in [vocab/diets.json](vocab/diets.json). Never for allergens, gluten, halal, kosher or Jain. | Only as a count, always labelled "likely" and shown in grey, never as a fact about a dish: "about 11 more dishes look vegetarian". It travels on the Tier 1 menu record as `likely` ([FORMAT.md](FORMAT.md)). |
| 5. Single tag | One person's tag. | Not shown to anyone. It only creates a task, such as "can someone photograph the menu?" |

## Rules

- **A report of getting sick or of an allergic reaction** immediately takes down that place's visitor-report summary until it's reviewed, however many good reports it has.
- **Halal and kosher** certification is issued by specific agencies, each with its own standards, scope and expiry. A supplier's certificate for one ingredient doesn't certify a restaurant. Certification only appears as a Tier 1 check that names the agency.
- **Each reporter's own framing** travels with their report, e.g. "I have celiac" or "I keep kosher and accept agency X only".
- Vegan and vegetarian dish availability is low-risk and open to everyone. Cross-contact, allergens and religious certification are safety and identity claims, and they follow the tiers strictly.
- **Inferred counts** follow the rules in [tools/dietary/dietInference.mjs](tools/dietary/dietInference.mjs): a meat or fish word in the dish or its section rules out every guess; a dairy, egg or honey word rules out Vegan; Sattvic needs a Jain or sattvic cue in the dish or its section, and is never guessed when the dish names onion, garlic, egg or alcohol. A dish the menu already labels is counted as marked, not likely.
- Dietary contributions earn no points.
