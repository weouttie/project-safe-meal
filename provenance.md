# Provenance: where every fact comes from

Every fact in Project Safe Meal says where it came from. A fact with no provenance is never published.

## What each fact carries

| Field | Meaning |
|---|---|
| `value` | The fact itself, e.g. opening hours |
| `source` | How we know it: `witness`, `owner`, `menu`, `import:overture`, `import:wikidata`, `import:us-public-domain`, `import:openstreetmap` |
| `upstream` / `license` | For imported facts: which open dataset, and the license that comes with it |
| `last_verified` | When someone last confirmed it |
| `confirmations` | How many independent people confirmed it |

Where facts from different upstreams meet in one record, each field says its own upstream.

## Allowed sources

- What you know first-hand: you were there, or you own the place.
- **Overture Maps** (CDLA Permissive 2.0)
- **Wikidata** (CC0)
- **US federal public-domain data**, e.g. the National Park Service and US Forest Service
- **OpenStreetMap** (ODbL). Kept as its own layer under ODbL, with "© OpenStreetMap contributors".

## Never accepted

Anything copied from Google (Maps, Places, reviews, photos), Yelp, Foursquare, TripAdvisor, or any site or app whose terms forbid reuse. That covers hours, addresses, descriptions and photos. Don't look up a fact on one of those services and then type it in here. If you don't know it first-hand, leave it for someone who does.

Text copied from a business's own website (descriptions, marketing copy) isn't accepted either. Facts like hours, phone numbers and links are.

## Changes, reverts and removals

- Every change is a **changeset**: who, when, a short note, and the before and after values. Each place's history is public.
- A bad changeset is **reverted whole**, in one step. Reverting is normal and nothing to be ashamed of.
- **Redaction** is different. It removes a value from history too, and is only for personal data or content copied from a source that forbids it.
