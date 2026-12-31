# Moving CAMBot to BotPress
This folder is a setup guide, not a BotPress export: an export has to come from your own BotPress workspace. Menu names may differ by version.

1. Create a bot in BotPress Studio.
2. Add a Knowledge Base and import `knowledge.csv` (replace sample rows with verified data first).
3. Instructions for the bot: "Answer only from the knowledge base. If the answer is missing, say you do not have verified information and suggest the department office. Never invent names, times or dates. Use earlier messages for follow-ups."
4. Test the questions from `tests/test.js` in the emulator, then publish.
5. Put the script URLs from the Webchat embed snippet into `js/config.js`, then check that the chat bubble appears and replies.
6. Export the bot and commit the file here. Check it for keys first.
