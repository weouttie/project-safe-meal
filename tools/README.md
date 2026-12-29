# Tools

Two command-line tools (`overture`, `dietary`) and three small libraries (`provenance`, `vocab`, `experiences`). None needs an account or key. Code is MIT ([LICENSE](../LICENSE)).

Requirements: Node 22+ for the JavaScript tools; Python 3.9+ and `pip install duckdb` for the Overture extract.

Run every test: `npm test` (no install step; there are no dependencies).

## overture/extract.py: open place data for an area

Reads [Overture Maps](https://overturemaps.org) Places directly from Overture's public bucket, keeps food places and experiences, drops closed and low-confidence records, folds duplicates, and holds ambiguous pairs out for review. Every record it writes carries its upstream, license, GERS id and release ([FORMAT.md](../FORMAT.md)).

```sh
pip install duckdb
python3 tools/overture/extract.py --release 2026-12-16.0 \
  --bbox -73.845,40.745,-73.815,40.775 \
  --out flushing.ndjson --review-out flushing-review.ndjson
```

- `--layers place`, `--layers experience`, or both (default).
- `--parquet-dir DIR` reads parquet files you downloaded instead of the bucket.
- The current release is listed at https://docs.overturemaps.org/release/latest/.

Overture data is under [CDLA-Permissive-2.0](../LICENSES/CDLA-Permissive-2.0.txt). If you share what this tool writes, include that license text.

## dietary/count-dishes.mjs: dish counts by diet for a dated menu

```sh
node tools/dietary/count-dishes.mjs menu.json
```

`menu.json` holds `capturedOn` (a date), `source`, and `dishes` (`name`, optional `description`, `section`, and `tags` for what the menu itself marks). The output keeps **marked** and **likely** counts apart. It is a fact about a document on a date, never a safety claim ([dietary.md](../dietary.md)).

## provenance/stamps.mjs: per-field stamp rules

A small library implementing [provenance.md](../provenance.md): who wrote each field, when, and a fingerprint of the value.
- A writer only overwrites a field it owns, or an empty one.
- A re-import only replaces stamps for fields it actually wrote, so other writers' provenance stays intact.
- An automated value is retracted only by the same source re-reading without it.

## vocab/vocab.mjs and experiences/hikeDifficulty.mjs

- `validateDiets`, `validateExperienceDetails`: check the shared lists in [vocab/](../vocab/README.md). Run by `npm test`.
- `dietBadges(evidence)`: which diet icons to show in colour (marked) and grey (likely).
- `hikeDifficulty(lengthKm, elevationGainM)`: easiest to very strenuous, using the NPS Shenandoah method.
