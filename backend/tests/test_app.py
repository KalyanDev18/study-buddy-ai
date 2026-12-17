import os
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import app as app_module


class StudyBuddyTests(unittest.TestCase):
    def setUp(self):
        app_module.app.testing = True
        self.client = app_module.app.test_client()
        app_module._rate_hits.clear()
        app_module._cache.clear()
        app_module._client = None

    def test_health_endpoint(self):
        resp = self.client.get("/api/health")
        self.assertEqual(resp.status_code, 200)
        data = resp.get_json()
        self.assertEqual(data["status"], "ok")
        self.assertIn("model", data)
        self.assertIn("configured", data)
        self.assertEqual(data["maxChars"], app_module.MAX_TEXT_CHARS)

    def test_vercel_cors_header(self):
        with self.client.get("/api/health", headers={"Origin": "https://study-buddy-ai.vercel.app"}) as resp:
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(resp.headers.get("Access-Control-Allow-Origin"), "https://study-buddy-ai.vercel.app")

    def test_static_routes(self):
        for path in ("/", "/style.css", "/script.js", "/manifest.json", "/sw.js", "/icon-192.png"):
            with self.client.get(path) as resp:
                self.assertEqual(resp.status_code, 200, f"Expected 200 for {path}")
        with self.client.get("/nonexistent-file.txt") as resp:
            self.assertEqual(resp.status_code, 404)

    def test_validation_errors(self):
        r_empty = self.client.post("/api/summarize", json={"text": "   "})
        self.assertEqual(r_empty.status_code, 400)

        r_long = self.client.post("/api/summarize", json={"text": "a" * (app_module.MAX_TEXT_CHARS + 1)})
        self.assertEqual(r_long.status_code, 413)

    def test_missing_api_key_returns_503(self):
        with patch.object(app_module, "get_api_key", return_value=""):
            resp = self.client.post("/api/summarize", json={"text": "Photosynthesis converts light."})
            self.assertEqual(resp.status_code, 503)

    def test_summarize_with_mocked_client(self):
        fake_models = SimpleNamespace(
            generate_content=lambda model, contents: SimpleNamespace(text="- Key point 1\n- Key point 2")
        )
        fake_client = SimpleNamespace(models=fake_models)
        with patch.object(app_module, "get_client", return_value=fake_client):
            resp = self.client.post("/api/summarize", json={"text": "Study notes about cells."})
            self.assertEqual(resp.status_code, 200)
            self.assertEqual(resp.get_json()["result"], "- Key point 1\n- Key point 2")

    def test_flashcards_parsing_and_fallback(self):
        json_payload = '```json\n[{"question": "What is ATP?", "answer": "Energy currency of the cell."}]\n```'
        cards = app_module.parse_cards(json_payload)
        self.assertEqual(len(cards), 1)
        self.assertEqual(cards[0]["question"], "What is ATP?")

        qa_payload = "Q1: What is DNA?\nA1: Genetic blueprint.\nQ2: What is RNA?\nA2: Messenger molecule."
        fallback_cards = app_module.parse_cards(qa_payload)
        self.assertEqual(len(fallback_cards), 2)
        self.assertEqual(fallback_cards[1]["answer"], "Messenger molecule.")

    def test_rate_limit(self):
        fake_models = SimpleNamespace(
            generate_content=lambda model, contents: SimpleNamespace(text="Summary")
        )
        fake_client = SimpleNamespace(models=fake_models)
        with patch.object(app_module, "get_client", return_value=fake_client):
            with patch.object(app_module, "RATE_LIMIT_MAX", 2):
                self.assertEqual(self.client.post("/api/summarize", json={"text": "Note 1"}).status_code, 200)
                self.assertEqual(self.client.post("/api/summarize", json={"text": "Note 2"}).status_code, 200)
                self.assertEqual(self.client.post("/api/summarize", json={"text": "Note 3"}).status_code, 429)


if __name__ == "__main__":
    unittest.main()
