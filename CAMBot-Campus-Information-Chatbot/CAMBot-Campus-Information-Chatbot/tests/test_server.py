import json, os, sys, tempfile, threading, unittest, urllib.request, urllib.error
os.environ.update(CAMBOT_STORE=os.path.join(tempfile.mkdtemp(), "d.json"), CAMBOT_ADMIN_TOKEN="test-token")
os.environ["CAMBOT_DB"] = os.path.join(tempfile.mkdtemp(), "c.db")
os.environ.pop("ANTHROPIC_API_KEY", None); os.environ.pop("GEMINI_API_KEY", None)
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import server

class ServerTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        server.Handler.log_message = lambda *a: None
        cls.srv = server.ThreadingHTTPServer(("127.0.0.1", 0), server.Handler)
        threading.Thread(target=cls.srv.serve_forever, daemon=True).start()
    @classmethod
    def tearDownClass(cls): cls.srv.shutdown()
    def call(self, path, body=None, token="test-token"):
        req = urllib.request.Request(f"http://127.0.0.1:{self.srv.server_port}{path}", body and json.dumps(body).encode(), {"X-Token": token})
        try:
            with urllib.request.urlopen(req) as r: return r.status, r.read().decode()
        except urllib.error.HTTPError as e: return e.code, ""
    def test_flow(self):
        doc = {"name": "test.txt", "text": "The hostel gate closes at nine."}
        self.assertEqual(self.call("/api/docs", doc, "bad")[0], 401)
        self.assertEqual(self.call("/api/docs", doc)[0], 200)
        self.assertIn("test.txt", self.call("/api/ask", {"question": "When does the hostel gate close?"})[1])
        self.assertIn("couldn't find", self.call("/api/ask", {"question": "What is the bus fee?"})[1])
        self.call("/api/delete", {"name": "test.txt"})
        self.assertIn("couldn't find", self.call("/api/ask", {"question": "hostel gate"})[1])
    def test_content(self):
        entry = {"kind": "info", "key": "hostel", "title": "Hostel", "text": "Test hostel text"}
        self.assertEqual(self.call("/api/content", entry, "bad")[0], 401)
        self.assertEqual(self.call("/api/content", entry)[0], 200)
        self.call("/api/content", dict(entry, text="Updated text"))
        body = self.call("/api/content")[1]
        self.assertIn("Updated text", body); self.assertNotIn("Test hostel", body)
        self.assertEqual(self.call("/api/content", dict(entry, kind="x"))[0], 400)
        self.assertEqual(self.call("/api/audit", token="bad")[0], 401)
        self.assertIn("saved info", self.call("/api/audit")[1])
    def test_references(self):
        self.call("/api/docs", {"name": "guide.md", "text": "# Parking\nBikes park near gate two.\n\n# Canteen\nLunch starts at noon."})
        body = self.call("/api/ask", {"question": "where do bikes park"})[1]
        self.assertIn("guide.md, section Parking", body); self.assertNotIn("Lunch", body)
        self.assertEqual([r for r, _ in server.chunks("a.pdf", "[page 1]\none\n[page 2]\ntwo")], ["a.pdf, page 1", "a.pdf, page 2"])
        self.call("/api/delete", {"name": "guide.md"})
    def test_gemini_provider(self):
        from unittest import mock
        reply = {"candidates": [{"content": {"parts": [{"text": "mock reply"}]}}]}
        with mock.patch.dict(os.environ, {"GEMINI_API_KEY": "k"}), mock.patch.object(server.ai, "_post", return_value=reply) as post:
            out = server.answer("what about eligibility", [{"role": "user", "text": "Tell me about admissions"}])
        url, headers, body = post.call_args[0]
        self.assertIn("mock reply", out); self.assertIn("not official", out)
        self.assertEqual(headers["x-goog-api-key"], "k"); self.assertNotIn("k=", url)
        self.assertIn("Tell me about admissions", body["contents"][0]["parts"][0]["text"])
        with mock.patch.dict(os.environ, {"GEMINI_API_KEY": "k"}), mock.patch.object(server.ai, "_post", side_effect=OSError):
            self.assertEqual(server.answer("zebra question"), server.UNKNOWN)
    def test_private_files(self):
        for path in ("/server.py", "/ai.py", "/data/docs.json", "/.git/config"): self.assertEqual(self.call(path)[0], 404)
        self.assertEqual(self.call("/index.html")[0], 200)

unittest.main()
