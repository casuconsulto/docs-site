# [0] Documentation Index & Knowledge Base

Welcome to the technical documentation for **[0]** (formerly *extendobot*). This knowledge base is structured into modular reference manuals designed both for human developers and for feeding to external LLMs (Claude, ChatGPT, Gemini, local Ollama) as authoritative context briefs.

---

## Documentation Library

the manuals in this section, in reading order:

- [project readme](/projects/tcpbot/prose/PROJECT-README.md) — what
  [0] is, quick start
- [plugin development](/projects/tcpbot/prose/PLUGIN_DEVELOPMENT.md) —
  plugin authoring guide, `PluginBase` dsl
- [architecture inventory](/projects/tcpbot/prose/ARCHITECTURE_INVENTORY.md) —
  core runtime and plugin catalog
- [database and storage](/projects/tcpbot/prose/DATABASE_AND_STORAGE.md) —
  sqlite layer, mongo-style collection api, schemas
- [ai and ollama](/projects/tcpbot/prose/AI_AND_OLLAMA.md) — ollama
  integration, persona, context compression
- [auth and security](/projects/tcpbot/prose/AUTH_AND_SECURITY.md) —
  sasl, nickserv account validation, acl, sandboxing
- [flood and throttling](/projects/tcpbot/prose/FLOOD_AND_THROTTLING.md) —
  group throttling, pastebin fallback
- [hot reload and operations](/projects/tcpbot/prose/HOT_RELOAD_AND_OPERATIONS.md) —
  deployment, zero-downtime hot-reloader, `verify.rb`

source code methods and classes also carry yard docstrings
(`@param`, `@return`, `@example`); in the bot repo,
`bundle exec rake docs:build` generates the browsable html
reference from them.

## Guide Summaries

### 1. [Plugin Development Guide & LLM Primer](/projects/tcpbot/prose/PLUGIN_DEVELOPMENT.md)
*The essential developer handbook.*
- Lowest-friction plugin creation using `PluginBase`.
- Declarative `cmd` and `subcmd` DSL (automatic `@clist` and `@@commands` registration).
- Threading rules (`async(m) { ... }`), flood safety (`reply_or_paste`, `throttle_stream`).
- 4 copy-pasteable production templates (API client, SQLite CRUD, ASCII banner, simple utility).

### 2. [Architecture & Plugin Inventory](/projects/tcpbot/prose/ARCHITECTURE_INVENTORY.md)
*The complete system inventory.*
- Overview of core runner `./extendobot`, multi-server manager `Util::BotFamily`, and core classes.
- Comprehensive inventory cards for all **28 active plugins** detailing commands, subcommands, ACL levels, and database dependencies.

### 3. [Database & Storage Architecture](/projects/tcpbot/prose/DATABASE_AND_STORAGE.md)
*The persistence reference.*
- SQLite3 migration details (`etc/extendobot.sqlite3` and `etc/art.sqlite3`).
- Document collection API emulation (`Util::SQLiteCollection` / `Util::SQLiteCursor`).
- Table schemas and administrative CLI commands (`setup_db.py`).

### 4. [AI & Ollama Subsystem Reference](/projects/tcpbot/prose/AI_AND_OLLAMA.md)
*The intelligence engine.*
- Integration with local Ollama daemon (`liquid-lfm`).
- The distilled **Markus** persona (calm, observant structural mirror).
- Multi-turn conversation context with username attribution (`<nick>: <prompt>`), token ceiling tracking, and automatic summarization.
- Strictly lowercase typography enforcement.

### 5. [Authentication & Security Architecture](/projects/tcpbot/prose/AUTH_AND_SECURITY.md)
*Security, identity, and access control.*
- SASL PLAIN IRC registration and automated NickServ identification.
- NickServ account verification (`Hooks::ACLHook`) to prevent nick-spoofing.
- 5-tier ACL hierarchy (0=Public, 10=User, 50=Mod, 100=Admin, 9001=Superadmin).
- Isolated subprocess command evaluation in `plugins/RawDog.rb` and `classes/Sandbox.rb`.

### 6. [Flood Prevention & Throttling System](/projects/tcpbot/prose/FLOOD_AND_THROTTLING.md)
*IRC rate limiting & stability.*
- Dual-interval group throttling strategy (`group_size`, `line_delay`, `group_delay`).
- Dynamic runtime configuration via `:throttle` commands.
- Multi-line overflow fallback with automated pastebin uploads (`dpaste.org`, `ix.io`, `sprunge.us`).

### 7. [Operations, Deployment & Hot-Reloading](/projects/tcpbot/prose/HOT_RELOAD_AND_OPERATIONS.md)
*Running the bot in production.*
- Supervision with tmux or systemd.
- Zero-downtime hot-reloading with debounced file watching and pre-flight syntax checks (`classes/HotReloader.rb`).
- In-chat plugin reloads (`:plug.reload <name>`, `:plug.hotswap`).
- Automated verification test suite (`verify.rb`).
