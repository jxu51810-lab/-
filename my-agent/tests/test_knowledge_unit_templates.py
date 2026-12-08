import json
import unittest

from scripts.create_knowledge_unit_template import SCHEMA_PATH, load_schema, render_template


class KnowledgeUnitTemplateTests(unittest.TestCase):
    def test_schema_has_ten_documented_types(self):
        schema = load_schema()
        self.assertEqual(
            set(schema["types"]),
            {
                "person",
                "institution",
                "place",
                "work",
                "publication",
                "term",
                "procedure",
                "event",
                "culture",
                "polity",
            },
        )

    def test_schema_is_valid_json_and_source_declared(self):
        with SCHEMA_PATH.open("r", encoding="utf-8") as schema_file:
            schema = json.load(schema_file)
        self.assertIn("INFO-KU", schema["source"])
        self.assertIn("type", schema["required_metadata"])

    def test_each_type_renders_its_fields_without_knowledge_facts(self):
        schema = load_schema()
        for unit_type, details in schema["types"].items():
            with self.subTest(unit_type=unit_type):
                rendered = render_template(unit_type, schema)
                self.assertIn(f"type: {unit_type}", rendered)
                self.assertIn("空白模板，不是知识元记录", rendered)
                for field in details["fields"]:
                    self.assertIn(f"`{field}`", rendered)
                self.assertIn("| 来源定位 |", rendered)
                self.assertNotIn("Crimean War", rendered)

    def test_unknown_type_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "Unknown knowledge-unit type"):
            render_template("family", load_schema())


if __name__ == "__main__":
    unittest.main()
