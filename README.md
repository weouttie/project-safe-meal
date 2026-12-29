# Project Safe Meal

An open community building place data together: what people can eat where, and the experiences worth stopping for, from lookouts and scenic drives to roadside detours.

> **Nothing here is guaranteed.** Project Safe Meal publishes the best evidence the community can gather, with the source and date on every fact. Kitchens change their recipes and suppliers, and trails, roads and lookouts change with the seasons. "Safe" in our name is what we're working toward, never a certification. Always tell the restaurant about your allergy or celiac disease, check access and conditions before you go, and judge for yourself.

## What's here

| Layer | What it holds | Status |
|---|---|---|
| Dietary evidence | Dish counts from dated menus, owner statements, and visitors' reports, each labelled with how strong its evidence is ([dietary.md](dietary.md)) | Opening first |
| Experiences | Scenic stops, lookouts, trailheads, detours, with access type and safety notes ([experiences.md](experiences.md)) | Coming |
| Places | Restaurants, cafes and other places: existence, address, hours, links | Later, on a quarterly lag |

There's no data in this repository yet. It will arrive in [data/](data/) in the order above. See [Roadmap](#roadmap).

## Licenses: two separate grants

- **Data** (everything under `data/`): [CC BY 4.0](LICENSE). Use it for anything, including commercially, as long as you credit "Project Safe Meal contributors". Some layers carry their upstream's license too, for example OpenStreetMap data under ODbL. Every row says which.
- **Code** (tools, converters, scripts): [MIT](LICENSE-CODE).

Open data and open source are different grants. Neither file covers the other.

## How the data stays honest

- Every fact carries its source, when it was last checked, and how many people independently confirmed it ([provenance.md](provenance.md)).
- Nothing is copied from Google, Yelp, Foursquare or any other service that forbids it. Our sources are open data (Overture, Wikidata, US public-domain data, and OpenStreetMap as its own layer) plus what contributors know first-hand.
- One person's word doesn't publish a fact. Facts go live when independent people agree, and anything can be reverted.
- Dietary claims follow strict rules. We never publish "celiac safe", "allergy safe" or a certification we haven't checked in the certifier's own register ([dietary.md](dietary.md)).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). In short: tell us what you know first-hand, from the WeOuttie app or as a GitHub issue. Your contribution is published under this project's licenses.

**Business owners:** to fix or remove something about your place, see [corrections.md](corrections.md).

## Who runs this

[WeOuttie](https://weouttie.com), an app for planning hangouts with friends, started the project and stewards it. WeOuttie is the first app built on this data, not the owner of the community's work. Anyone may build on the data, rank it however they like, or run their own app on it. No one, WeOuttie included, sells ranking, badges or dietary status. See [GOVERNANCE.md](GOVERNANCE.md).

## Roadmap

1. **Now:** the community, these rules, and contributions.
2. **First data:** the dietary evidence layer, under CC BY 4.0.
3. **Then:** experiences.
4. **Later:** the full place dataset, published on a quarterly lag once community contributions sustain it.

High-volume and commercial access to fresh data will be a metered, paid API. It funds the infrastructure. There will never be a free unlimited API. The published files stay free.
