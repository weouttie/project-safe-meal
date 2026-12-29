<a href="https://weouttie.com"><img src="docs/assets/weouttie-icon.svg" alt="WeOuttie" width="72" height="72"></a>

# Project Safe Meal

An open community building place data together: what people can eat where, and the experiences worth stopping for, from lookouts and scenic drives to roadside detours.

> **Nothing here is guaranteed.** The community publishes the best dietary evidence it can, with the source and date on every fact. Kitchens change their recipes and suppliers, and trails, roads and lookouts change with the seasons. Each person judges for themselves. Project Safe Meal publishes facts and evidence counts, never safety certifications. You will never see "celiac-safe" or "allergy-safe" here as a claim about a place. "Safe" in our name is what we're working toward. Always tell the restaurant about your allergy or celiac disease, and check access and conditions before you go.

## What's here

| Layer | What it holds | Status |
|---|---|---|
| Dietary evidence | Dish counts from dated menus, owner statements, and visitors' reports, each labelled with how strong its evidence is ([dietary.md](dietary.md)) | Opening first |
| Experiences | Scenic stops, lookouts, trailheads, detours, with access type and safety notes ([experiences.md](experiences.md)) | Coming |
| Places | Restaurants, cafes and other places: existence, address, hours, links | Later, on a quarterly lag |

There's no data in this repository yet. It launches with the documents, the [tools](tools/README.md) and the [data format](FORMAT.md). Data will arrive in [data/](data/) in the order above. See [Roadmap](#roadmap).

## Licenses: two separate grants

| What | License | File |
|---|---|---|
| **Code**: everything under `tools/` | MIT | [LICENSE](LICENSE) |
| **Data**: everything under `data/`, and the community's contributions | CC BY 4.0. Credit "Project Safe Meal contributors". | [LICENSE-DATA](LICENSE-DATA) |
| Data that came from an open upstream | Each record's `provenance.license` names its upstream's license: CDLA-Permissive-2.0 for Overture, ODbL for OpenStreetMap (kept in separate files), CC0 for Wikidata. | [LICENSES/](LICENSES/) |

Open data and open source are different grants. Neither license covers the other, and neither covers the WeOuttie name or icon.

## How the data stays honest

- Every fact carries its source, when it was last checked, and how many people independently confirmed it ([provenance.md](provenance.md)).
- Nothing is copied from Google, Yelp, Foursquare or any other service that forbids it. Our sources are open data (Overture, Wikidata, US public-domain data, and OpenStreetMap as its own layer) plus what contributors know first-hand.
- One person's word doesn't publish a fact. Facts go live when independent people agree, and anything can be reverted.
- Dietary claims follow strict rules. We never publish "celiac safe", "allergy safe" or a certification we haven't checked in the certifier's own register ([dietary.md](dietary.md)).

## Shared lists

The diets and restrictions we track, and the details we record for experiences (bike racks, parking, restrooms, hike length, elevation and difficulty...), are open lists anyone can add to: see [vocab/](vocab/README.md). Diets marked by a menu or owner show in colour; likely ones show in grey; allergens are never guessed.

## Contributing

- **On GitHub:** [open an issue](https://github.com/weouttie/project-safe-meal/issues/new/choose) and pick a form: fix a place, add a missing place, add a menu, add an experience, or propose a diet or detail.
- **In the WeOuttie app:** Suggest a fix, Add a menu, or add your own photos on any place.

Read [CONTRIBUTING.md](CONTRIBUTING.md) for the terms, and [what happens next](docs/what-happens-next.md) for how a contribution gets into the data.

**Business owners:** to fix or remove something about your place, see [corrections.md](corrections.md).

## Who runs this

[WeOuttie](https://weouttie.com), an app for planning hangouts with friends, started the project and stewards it. WeOuttie is the first app built on this data, not the owner of the community's work. Anyone may build on the data, rank it however they like, or run their own app on it. No one, WeOuttie included, sells ranking, badges or dietary status. See [GOVERNANCE.md](GOVERNANCE.md).

## Roadmap

1. **Now:** the community, these rules, the [tools](tools/README.md) and the [data format](FORMAT.md). No data dump yet.
2. **Next:** the dietary evidence layer, under CC BY 4.0.
3. **Then:** experiences.
4. **Later:** the full place dataset, on a quarterly lag, when the steward announces it.

Until then, and alongside it, commercial and high-volume access to fresh data is through WeOuttie's paid, metered API. There is never a free unlimited API tier. The published files stay free.
