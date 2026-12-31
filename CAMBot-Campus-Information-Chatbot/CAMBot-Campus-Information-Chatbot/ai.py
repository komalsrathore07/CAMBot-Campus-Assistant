"""Replaceable AI providers. Keys are read from the environment and never reach the browser."""
import json, os, urllib.request

def provider():
    if os.environ.get("GEMINI_API_KEY"): return "gemini"
    return "anthropic" if os.environ.get("ANTHROPIC_API_KEY") else None

def _post(url, headers, body):
    request = urllib.request.Request(url, json.dumps(body).encode(), {"content-type": "application/json", **headers})
    with urllib.request.urlopen(request, timeout=30) as response:
        return json.load(response)

def generate(system, prompt):
    if provider() == "gemini":
        model = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")
        data = _post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                     {"x-goog-api-key": os.environ["GEMINI_API_KEY"]},
                     {"systemInstruction": {"parts": [{"text": system}]}, "contents": [{"role": "user", "parts": [{"text": prompt}]}]})
        text = "".join(p.get("text", "") for p in data["candidates"][0]["content"]["parts"] if not p.get("thought"))
    else:
        data = _post("https://api.anthropic.com/v1/messages",
                     {"x-api-key": os.environ["ANTHROPIC_API_KEY"], "anthropic-version": "2023-06-01"},
                     {"model": os.environ.get("CAMBOT_MODEL", "claude-haiku-5-5"), "max_tokens": 600, "system": system,
                      "messages": [{"role": "user", "content": prompt}]})
        text = "".join(b.get("text", "") for b in data["content"])
    if not text.strip(): raise ValueError("empty AI reply")
    return text
