# CAMBot: Campus Information Chatbot
A campus assistant prototype with a rule-based chatbot, optional Python server and optional AI answers.

> Faculty, timings, rooms and rules bundled here are **sample data**.

## Features
- Follow-up context, typo tolerance, Hinglish and limited Hindi
- Campus pages, chat history (saving is opt-in), dark interface, student form
- Server mode: document search with page or section references, SQLite notices, FAQs and campus topics, token-protected admin page, activity log, request limit

The main screen is `index.html` (reference-desk design, `css/design.css`, `js/design.js`). Chats clear on refresh. Each answer has a Google search link. It has chat history (rename, delete, export), feedback, read aloud, voice input where supported and Ctrl+K search. There are no student logins or roles; only the admin page is token protected.

## Gemini AI
Set the key only in your terminal, never in a file you commit:
```
export GEMINI_API_KEY=your-key        # PowerShell: $env:GEMINI_API_KEY="your-key"
export CAMBOT_ADMIN_TOKEN=long-secret
python3 server.py
```
`GEMINI_MODEL` changes the model (default `gemini-3.8-flash`). Questions, recent messages and matching document passages are sent to Google. Without a key the app answers locally.

## Architecture
Browser (`js/engine.js`, `js/knowledge.js`) answers first. If it cannot, `server.py` searches uploaded documents (BM25 keyword ranking) and, if `ANTHROPIC_API_KEY` is set, asks the AI. See `docs/architecture.md`.

## Run
Basic: open `index.html`. Server:
```
pip install -r requirements.txt   # only for PDF
CAMBOT_ADMIN_TOKEN=long-secret python3 server.py
```
Open http://localhost:8000 and `/admin.html`. Optional: `ANTHROPIC_API_KEY`, `CAMBOT_MODEL`. Data is stored in `data/` (SQLite and documents); back up that folder.

## Folders
`js/` `css/` interface and engine, `tests/`, `docs/`, `botpress/` setup guide, `screenshots/`

## Test
`node tests/test.js` and `python3 tests/test_server.py`

## Screenshots
![Desktop](screenshots/desktop.png) ![Mobile](screenshots/mobile.png)

## Limitations and next steps
No semantic embeddings, user accounts, server-side chat history, roles, OCR or analytics. Stored answers are not translated. BotPress is not connected. Local use only: public hosting needs HTTPS and real authentication.

## Author
Your name here
