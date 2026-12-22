# Zepa Language Support for VSCode

Syntax highlighting, snippets, and LSP features (diagnostics, completion,
hover, go-to-definition, rename, formatting) for the
[Zepa programming language](https://github.com/ZepaLang-Dev/Zepa-Docs) (`.zp`).

## Requirements

A `zepa` binary on your PATH (the extension runs `zepa lsp`), or set
`zepa.path` to its absolute location. Highlighting and snippets work
without the binary; LSP features need it.

> Status: Org scaffold, not yet on the Marketplace. Native v2.11.19
> binaries are being finalized; until then build Zepa from source
> (hidecard/zepa). The mature in-repo extension lives at
> `hidecard/zepa` `vscode-extension/` — this repo becomes canonical
> after reconciliation (see AUDIT in the preparation package).

## Commands

- **Zepa: Run Current File** — `zepa run <file>`
- **Zepa: Check Workspace** — `zepa check --json`
- **Zepa: Format Current File** — `zepa fmt <file>`
- **Zepa: Doctor** — `zepa doctor --json`
- **Zepa: Restart Language Server**

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `zepa.path` | `zepa` | Binary name/path |
| `zepa.lsp.enabled` | `true` | Start `zepa lsp` |
| `zepa.check.onSave` | `false` | `zepa check --json` on save |
| `zepa.trace.server` | `off` | LSP tracing |

## Develop

```sh
npm install
npm run compile
npm test          # manifest sanity, no VSCode needed
npx vsce package  # build .vsix (marketplace publish is owner-gated)
```

Grammar is synced with
[ZepaLang-Dev/zepa-grammar](https://github.com/ZepaLang-Dev/zepa-grammar)
(MIT, also the GitHub Linguist submission source). MIT license.
