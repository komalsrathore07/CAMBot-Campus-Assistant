# Architecture and conversation flow
```mermaid
flowchart TD
 U[User] --> UI[Chat interface] --> N[Normalize and fix typos]
 N --> K{All words known?}
 K -- no --> F[Fallback]
 K -- yes --> I[Intent and entity] --> C[Fill gaps from context]
 C --> Q{Subject missing?}
 Q -- yes --> A[Ask which subject]
 Q -- no --> KB[(Knowledge base)] --> R[Response] --> UI
 F --> UI
 A --> UI
```
Modules: `app.js` (interface), `engine.js` (query processing, dialogue, response), `knowledge.js` (content).
The local engine is rule-based (keyword intent scoring), so the demo runs without any account. BotPress is the planned NLP engine, see `botpress/`.
