# Zap Language Support for VSCode

Syntax highlighting, snippets, and LSP features (diagnostics, completion,
hover, go-to-definition, rename, formatting) for the
[Zap programming language](https://github.com/ZapLang-Dev/ZAP-Docs) (`.zp`).

## Requirements

A `zap` binary on your PATH (the extension runs `zap lsp`), or set
`zap.path` to its absolute location. Highlighting and snippets work
without the binary; LSP features need it.

> Status: Org scaffold, not yet on the Marketplace. Native v2.11.19
> binaries are being finalized; until then build Zap from source
> (hidecard/zap). The mature in-repo extension lives at
> `hidecard/zap` `vscode-extension/` — this repo becomes canonical
> after reconciliation (see AUDIT in the preparation package).

## Commands

- **Zap: Run Current File** — `zap run <file>`
- **Zap: Check Workspace** — `zap check --json`
- **Zap: Format Current File** — `zap fmt <file>`
- **Zap: Doctor** — `zap doctor --json`
- **Zap: Restart Language Server**

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `zap.path` | `zap` | Binary name/path |
| `zap.lsp.enabled` | `true` | Start `zap lsp` |
| `zap.check.onSave` | `false` | `zap check --json` on save |
| `zap.trace.server` | `off` | LSP tracing |

## Develop

```sh
npm install
npm run compile
npm test          # manifest sanity, no VSCode needed
npx vsce package  # build .vsix (marketplace publish is owner-gated)
```

Grammar is synced with
[ZapLang-Dev/zap-grammar](https://github.com/ZapLang-Dev/zap-grammar)
(MIT, also the GitHub Linguist submission source). MIT license.
