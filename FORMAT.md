# Data format

All data files are [NDJSON](https://github.com/ndjson/ndjson-spec): one JSON record per line, UTF-8. A release is a full snapshot plus daily diff files. There is no data in this repository yet; this is the format it will use, and the format the [tools](tools/README.md) write today.

## Every record

| Field | Type | Meaning |
|---|---|---|
| `id` | string | Stable id. Imported records keep their upstream id, e.g. `overture:<GERS id>`. |
| `layer` | `place` \| `experience` | Food places, or experiences (scenic stops, lookouts, trails, parks...). |
| `name` | string | |
| `category` | string | Our category. Places: `RESTAURANT`, `CAFE`, `BAR`, `MARKET`. Experiences: `PARK`, `NATURE`, `WATER`, `TRAIL`, `HISTORIC`, `CULTURE`, `GARDEN`, `FARM`, `ANIMALS`, `FUN`, `CAMPING`, `PLAZA`. |
| `categoryDetail` | string | The upstream's more specific category, e.g. `chinese_restaurant`, `waterfall`. |
| `latitude`, `longitude` | number | WGS 84 degrees. For an experience marked approximate, rounded to about 1 km. |
| `address` | string \| null | One line. Experiences often have none. |
| `website`, `phone` | string \| null | |
| `provenance` | object | Where the record came from. See below. |

### `provenance`

| Field | Meaning |
|---|---|
| `upstream` | `overture`, `wikidata`, `us-public-domain`, `openstreetmap`, or `community` |
| `license` | The license this record's upstream data comes under: `CDLA-Permissive-2.0` (Overture), `CC0-1.0` (Wikidata), `public-domain` (US federal), `ODbL-1.0` (OpenStreetMap), `CC-BY-4.0` (community contributions) |
| `upstreamId` | The record's id at the upstream |
| `release` | The upstream release it was read from, e.g. `2026-12-16.0` |
| `confidence` | The upstream's own confidence score, when it has one |
| `retrievedAt` | When we read it (UTC) |

Records under ODbL are published only in their own ODbL files, never mixed into CC BY files. The CDLA-Permissive-2.0 text is in [LICENSES/](LICENSES/), as that license requires.

### `fields` (community-checked records)

Once people confirm or correct a record, each field carries a stamp of who last wrote it ([provenance.md](provenance.md), [tools/provenance](tools/provenance/stamps.mjs)):

```json
"fields": { "hours": { "src": "witness", "at": "2027-01-10T12:00:00Z", "h": "3f2a9c01b7d4", "confirmations": 3 } }
```

## Details (`details`)

Experiences, and places where they fit, carry details from [vocab/experience-details.json](vocab/experience-details.json). Each one has its own stamp:

```json
"details": {
  "bike_rack": { "value": true, "src": "witness", "at": "2027-01-10T12:00:00Z", "confirmations": 2 },
  "hike_length_km": { "value": 6.4, "src": "witness", "at": "2027-01-10T12:00:00Z" },
  "hike_difficulty": { "value": "moderate", "computed": true }
}
```

A detail older than its `recheckMonths` is shown as "not checked lately".

## Experience-only fields

| Field | Values |
|---|---|
| `access` | `public`, `fee`, `permit`, `seasonal`, or `null` while unknown |
| `season` | Free text when `access` is `seasonal`, e.g. "May to October" |
| `safetyNote` | Optional, e.g. "unfenced drop at the edge" |
| `approximateLocation` | `true` when the contributor asked to protect a fragile site |

## Dietary evidence

One record per piece of evidence, linked to a place by `placeId`. The tier always travels with it ([dietary.md](dietary.md)).

Tier 1, dish counts from a dated menu ([tools/dietary](tools/dietary/dishCounts.mjs)):

```json
{ "placeId": "overture:…", "tier": 1, "kind": "menu_dish_counts",
  "menu": { "capturedOn": "2027-01-10", "source": "https://…/menu.pdf" },
  "totalDishes": 42, "marked": { "VEGAN": 6 }, "likely": { "VEGAN": 3, "VEGETARIAN": 11 } }
```

- `marked` counts dishes the menu itself labels.
- `likely` counts unlabelled dishes that strong clues suggest. Always shown as "likely", never as "marked".
- Allergens and gluten are never guessed.

Diet ids come from [vocab/diets.json](vocab/diets.json). Apps show `marked` diets in colour and `likely` ones in grey ([vocab/README.md](vocab/README.md)).

Tier 2 (owner statement) and Tier 3 (visitors' reports) formats will be added here before those layers open.
