# Changelog

All notable changes to the ZepaLang for VS Code extension are documented here.

## [0.1.1] - 2026-12-22

### Changed

- Renamed Zap → **Zepa** everywhere (the `.zp` extension is
  unchanged): display name **ZepaLang for VS Code**, language id
  `zepa`, grammar `source.zepa`, commands `zepa.*`, settings
  `zepa.*`, default binary `zepa`, docs/repository links now point
  to ZepaLang-Dev / hidecard/zepa.
- The Marketplace extension id is unchanged
  (`ArkarYan.zaplang-support`) — this is an update to the existing
  listing, not a new extension.

### Added

- Legacy fallbacks: existing `zap.path`, `zap.lsp.enabled`, and
  `zap.check.onSave` settings are still read when the `zepa.*`
  equivalents are unset, and `zap.toml` workspaces still activate
  the extension.

### Fixed

- Snippets now use the `say` statement form (`say value`) instead of
  the invalid call form (`say(value)`); `say` is a statement
  keyword, not a builtin function. The grammar highlights `say` as a
  keyword accordingly.

## [0.1.0] - 2026-12-21

### Added

- Syntax highlighting for Zap (`.zp`) via TextMate grammar
  (`source.zap`, synced with ZapLang-Dev/zap-grammar).
- Snippets: `fn`, `class`, `if`, `for`, `while`, `try`, `say`, `assert`.
- Language-server client for `zap lsp`: diagnostics, completion,
  hover, go-to-definition, rename, document symbols, formatting.
- Commands: **Zap: Run Current File**, **Zap: Check Workspace**,
  **Zap: Format Current File**, **Zap: Doctor**,
  **Zap: Restart Language Server**.
- Run button in the editor title bar and editor context menu.
- Settings: `zap.path`, `zap.lsp.enabled`, `zap.check.onSave`,
  `zap.trace.server`.
- Bracket matching, auto-closing pairs, and indentation rules for
  Zap's colon-and-indent syntax.
