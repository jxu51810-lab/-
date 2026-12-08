"""KDS 回归测试（手册 §8.4：python -m unittest discover -s 05-scripts -q）

只测机械契约，不测语义正确性。
"""
from __future__ import annotations

import re
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import _kds  # noqa: E402


class TestTaxonomy(unittest.TestCase):
    def test_has_15_types(self):
        self.assertEqual(len(_kds.taxonomy()), 15)

    def test_dirs_unique(self):
        dirs = [t["dir"] for t in _kds.taxonomy().values()]
        self.assertEqual(len(dirs), len(set(dirs)))

    def test_every_type_has_question_and_test(self):
        for tid, t in _kds.taxonomy().items():
            self.assertTrue(t.get("question"), tid)
            self.assertTrue(t.get("test"), tid)


class TestPredicates(unittest.TestCase):
    def test_forbidden_relations(self):
        forbidden = set(_kds.predicates()["forbidden"])
        self.assertIn("related_to", forbidden)
        self.assertIn("associated_with", forbidden)

    def test_member_of_domain_range(self):
        spec = _kds.predicates()["predicates"]["member_of"]
        self.assertEqual(spec["domain"], ["person"])
        self.assertEqual(set(spec["range"]), {"family", "institution"})

    def test_no_predicate_name_collides_with_forbidden(self):
        preds = set(_kds.predicates()["predicates"])
        self.assertFalse(preds & set(_kds.predicates()["forbidden"]))


class TestCards(unittest.TestCase):
    def setUp(self):
        self.cards = _kds.load_cards()

    def test_cards_exist(self):
        self.assertGreaterEqual(len(self.cards), 1)

    def test_required_metadata(self):
        for c in self.cards:
            for key in ("title", "name_en", "type", "sources", "created", "updated"):
                self.assertIn(key, c.meta, f"{c.ku_id} 缺 {key}")

    def test_type_matches_directory(self):
        d2t = _kds.dir_to_type()
        for c in self.cards:
            self.assertEqual(c.declared_type, d2t.get(c.type_dir), c.ku_id)

    def test_claim_ids_unique(self):
        ids = []
        for c in self.cards:
            ids += [_kds.claim_id(c.ku_id, cl["field"], cl["text"]) for cl in c.claims]
        self.assertEqual(len(ids), len(set(ids)))


class TestEvidence(unittest.TestCase):
    def setUp(self):
        self.ev = _kds.load_evidence()

    def test_ids_unique(self):
        ids = [e["evidence_id"] for e in self.ev]
        self.assertEqual(len(ids), len(set(ids)))

    def test_id_format(self):
        for e in self.ev:
            self.assertRegex(e["evidence_id"], r"^evd-[a-z0-9\-]+-\d{3}$")

    def test_quotes_verbatim(self):
        texts = {}
        for sid, spec in _kds.registry()["sources"].items():
            texts[sid] = re.sub(r"\s+", "", (_kds.ROOT / spec["path"]).read_text(encoding="utf-8"))
        for e in self.ev:
            q = re.sub(r"\s+", "", e["original_quote"])
            self.assertIn(q, texts[e["source_id"]], e["evidence_id"])

    def test_scope_enum(self):
        scopes = set(_kds.load_yaml(_kds.RULES / "_taxonomy.yml")["claim_scopes"])
        for e in self.ev:
            self.assertIn(e["claim_scope"], scopes, e["evidence_id"])


class TestDerivation(unittest.TestCase):
    def test_single_source_caps_at_source_backed(self):
        ev = _kds.load_evidence()
        review = _kds.load_review()
        for c in _kds.load_cards():
            fields = _kds.derive_field_status(c, ev, review)
            for f in fields:
                self.assertIn(
                    f["status"],
                    {"unverified", "source_backed", "partially_verified", "externally_verified"},
                )
                if f["status"] == "source_backed":
                    self.assertEqual(len(f["independence_groups"]), 1, f["claim_id"])

    def test_card_status_is_min_of_fields(self):
        ev = _kds.load_evidence()
        review = _kds.load_review()
        for c in _kds.load_cards():
            fields = _kds.derive_field_status(c, ev, review)
            status, _ = _kds.derive_card_status(fields)
            worst = min(_kds.STATUS_RANK[f["status"]] for f in fields)
            self.assertEqual(_kds.STATUS_RANK[status], worst, c.ku_id)


class TestRelations(unittest.TestCase):
    def setUp(self):
        import graph

        self.graph = graph
        self.pdata = _kds.predicates()
        self.preds = self.pdata["predicates"]
        self.cards = _kds.load_cards()
        self.by_slug = {c.slug: c for c in self.cards}
        self.by_id = {c.ku_id: c for c in self.cards}
        self.fwd, self.rev = graph.build_label_maps(self.preds)

    def test_every_predicate_has_required_fields(self):
        for name, spec in self.preds.items():
            for f in ("label", "inverse_label", "tier", "domain", "range", "inverse"):
                self.assertTrue(spec.get(f), f"{name} 缺 {f}")

    def test_tier_counts_match(self):
        for tier, meta in self.pdata["tiers"].items():
            actual = sum(1 for s in self.preds.values() if s.get("tier") == tier)
            self.assertEqual(meta["count"], actual, tier)

    def test_available_count_matches(self):
        self.assertEqual(self.pdata["predicate_count_available"], len(self.preds))

    def test_labels_unique_across_directions(self):
        labels = list(self.fwd) + list(self.rev)
        self.assertEqual(len(labels), len(set(labels)), "正向与反向标签撞名")

    def test_reflexive_predicates_share_label(self):
        for name, spec in self.preds.items():
            if spec.get("reflexive"):
                self.assertEqual(spec["label"], spec["inverse_label"], name)

    def test_all_relation_labels_resolve(self):
        for c in self.cards:
            for rel in c.relations():
                ok = rel["predicate_label"] in self.fwd or rel["predicate_label"] in self.rev
                self.assertTrue(ok, f"{c.ku_id}: 谓词「{rel['predicate_label']}」无法解析")

    def test_reciprocal_writes_collapse_to_one_edge(self):
        """同一关系双向写法必须解析为同一 (subject, predicate, object)。"""
        seen = {}
        for c in self.cards:
            for rel in c.relations():
                resolved, err, _ = self.graph.resolve_relation(
                    c, rel, self.fwd, self.rev, self.by_slug
                )
                if err:
                    continue
                seen[resolved] = seen.get(resolved, 0) + 1
        dups = {k: v for k, v in seen.items() if v > 1}
        self.assertTrue(dups, "本库应有至少一组双向写法以验证去重")
        for (s, p, o), n in dups.items():
            self.assertEqual(n, 2, f"{s}--{p}-->{o} 出现 {n} 次，应为双向各 1 次")

    def test_no_mirrored_edges(self):
        """不得存在 (s,p,o) 与 (o,p,s) 同时成立。"""
        triples = set()
        for c in self.cards:
            for rel in c.relations():
                resolved, err, _ = self.graph.resolve_relation(
                    c, rel, self.fwd, self.rev, self.by_slug
                )
                if not err:
                    triples.add(resolved)
        for s, p, o in triples:
            self.assertNotIn((o, p, s), triples, f"方向冲突：{s}--{p}-->{o}")

    def test_formal_edges_are_reviewed(self):
        import json

        g = _kds.ROOT / "03-knowledge" / "graph.json"
        gp = json.loads(g.read_text(encoding="utf-8"))
        reviews = {}
        rp = _kds.EVIDENCE / "_relation_reviews.jsonl"
        for line in rp.read_text(encoding="utf-8").splitlines():
            if line.strip().startswith("{") or line.strip().endswith("}"):
                try:
                    rec = json.loads(line)
                except json.JSONDecodeError:
                    continue
                reviews[rec["edge_id"]] = rec
        for e in gp.get("edges", []) + gp.get("provisional_edges", []):
            rec = reviews.get(e["edge_id"])
            self.assertIsNotNone(rec, e["edge_id"])
            self.assertEqual(rec["verdict"], "supported")
            self.assertTrue(rec["reviewed"])

    def test_domain_range_holds(self):
        for c in self.cards:
            for rel in c.relations():
                resolved, err, _ = self.graph.resolve_relation(
                    c, rel, self.fwd, self.rev, self.by_slug
                )
                if err:
                    continue
                s, p, o = resolved
                spec = self.preds[p]
                self.assertIn(self.by_id[s].declared_type, spec["domain"], f"{p} domain")
                self.assertIn(self.by_id[o].declared_type, spec["range"], f"{p} range")


if __name__ == "__main__":
    unittest.main()
