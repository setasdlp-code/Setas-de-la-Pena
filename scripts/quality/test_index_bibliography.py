import unittest

from index_bibliography import KB, groups, locations, record, records


class BibliographyTest(unittest.TestCase):
    def test_same_doi_is_a_repeat_not_a_contradiction(self):
        rows = [record("a", doi="10.1016/S2095-3119(12)60033-1"),
                record("b", url="https://doi.org/10.1016/s2095-3119(12)60033-1.")]
        self.assertEqual(list(groups(rows)), [dict(by="doi", value="10.1016/s2095-3119(12)60033-1",
                                                  occurrences=["a", "b"], review=[])])

    def test_divergent_year_and_doi(self):
        rows = [record("a", "paper_002", year=2008, doi="10.1234/x"),
                record("b", "paper_002", year=2009, doi="10.1234/y")]
        self.assertEqual(next(groups(rows))["review"], ["year", "doi"])

    def test_missing_year_not_fabricated(self):
        row = record("x", year="n.d.")
        self.assertIn("exactYear", row["gaps"])
        self.assertNotIn("doi", row)

    def test_ficha_needs_context_and_exact_number(self):
        patterns = locations({"url": "https://www.feedipedia.org/node/266"})
        for line in ("ficha 266", "Feedipedia ficha 2661", "https://www.feedipedia.org/node/2661"):
            self.assertFalse(any(p.search(line) for p in patterns))
        self.assertTrue(any(p.search("Feedipedia, ficha 266") for p in patterns))
        self.assertFalse(locations({}))

    def test_preserves_escaped_and_regular_database_entries(self):
        rows = [row for row in records(KB) if "literature_database.md:" in row["at"]]
        for key in ("paper_001", "paper_019"):
            self.assertTrue(any(row["id"] == key and row["doi"] for row in rows))


if __name__ == "__main__":
    unittest.main()
