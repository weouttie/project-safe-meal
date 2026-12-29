"""Tests for extract.py's pure functions. No network, no DuckDB needed.

Run:  python3 -m unittest discover -s tools/overture
"""
import unittest

from extract import coordinate_from_wkt, compose_address, dedupe, map_record, names_similar, normalize_name, to_record


def raw(**kw):
    base = {
        "id": "g1", "name": "Joe's Cafe", "basicCategory": "cafe", "taxonomyPrimary": "cafe",
        "confidence": 0.9, "operatingStatus": "open", "latitude": 40.76, "longitude": -73.83,
        "addresses": [{"freeform": "1 Main St", "locality": "Flushing", "region": "NY", "postcode": "11354", "country": "US"}],
        "website": None, "phone": None,
    }
    base.update(kw)
    return base


class MapRecord(unittest.TestCase):
    def test_food_place(self):
        c, why = map_record(raw(), {"place", "experience"})
        self.assertIsNone(why)
        self.assertEqual((c["layer"], c["category"]), ("place", "CAFE"))
        self.assertEqual(c["address"], "1 Main St, Flushing, NY, 11354, United States")

    def test_experience_without_street_address(self):
        c, why = map_record(raw(basicCategory="waterfall", taxonomyPrimary="waterfall", addresses=[]), {"experience"})
        self.assertIsNone(why)
        self.assertEqual((c["layer"], c["category"], c["address"]), ("experience", "WATER", None))

    def test_rejections(self):
        self.assertEqual(map_record(raw(basicCategory="dental_clinic"), {"place"})[1], "category")
        self.assertEqual(map_record(raw(), {"experience"})[1], "category")
        self.assertEqual(map_record(raw(operatingStatus="permanently_closed"), {"place"})[1], "closed")
        self.assertEqual(map_record(raw(confidence=0.3), {"place"})[1], "confidence")
        self.assertEqual(map_record(raw(name="  "), {"place"})[1], "missing-name")
        self.assertEqual(map_record(raw(addresses=[]), {"place"})[1], "missing-address")


class Geometry(unittest.TestCase):
    def test_point_and_polygon(self):
        self.assertEqual(coordinate_from_wkt("POINT (-73.8 40.7)"), (-73.8, 40.7))
        lng, lat = coordinate_from_wkt("POLYGON ((0 0, 2 0, 2 2, 0 2))")
        self.assertEqual((lng, lat), (1.0, 1.0))
        self.assertIsNone(coordinate_from_wkt(""))

    def test_address_needs_a_street(self):
        self.assertIsNone(compose_address({"locality": "Flushing"}))


class Dedupe(unittest.TestCase):
    def cand(self, gid, name, lat, conf=0.9):
        c, _ = map_record(raw(id=gid, name=name, latitude=lat, confidence=conf), {"place"})
        return c

    def test_same_name_within_50m_folds_to_most_confident(self):
        kept, dups, review = dedupe([self.cand("a", "Joe's Cafe", 40.76, 0.7), self.cand("b", "Joes Cafe", 40.7601, 0.95)])
        self.assertEqual([k["_gersId"] for k in kept], ["b"])
        self.assertEqual(dups, [{"gersId": "a", "keptGersId": "b"}])
        self.assertEqual(review, [])

    def test_same_name_100m_apart_is_held_for_review(self):
        kept, dups, review = dedupe([self.cand("a", "Joe's Cafe", 40.76), self.cand("b", "Joe's Cafe", 40.7609)])
        self.assertEqual(kept, [])
        self.assertEqual(review[0]["reason"], "same-name-nearby")

    def test_names(self):
        self.assertEqual(normalize_name("The Joe's & Co."), "joes and co")
        self.assertTrue(names_similar("chipotle", "chipotle mexican grill"))
        self.assertFalse(names_similar("abc", "xyz"))


class Record(unittest.TestCase):
    def test_carries_upstream_and_license(self):
        c, _ = map_record(raw(), {"place"})
        r = to_record(c, "2026-12-16.0", "2026-12-29T00:00:00Z")
        self.assertEqual(r["id"], "overture:g1")
        self.assertEqual(r["provenance"]["upstream"], "overture")
        self.assertEqual(r["provenance"]["license"], "CDLA-Permissive-2.0")
        self.assertEqual(r["provenance"]["release"], "2026-12-16.0")
        self.assertFalse(any(k.startswith("_") for k in r))


if __name__ == "__main__":
    unittest.main()
