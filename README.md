# ZepaLang for VS Code

Syntax highlighting, snippets, LSP diagnostics, completion, hover,
formatting, and run/check commands for the
[Zepa programming language](https://zepalang-dev.github.io/Zepa-Docs/site/index.html)
(`.zp`) in Visual Studio Code.

Zepa (formerly Zap; the `.zp` extension is unchanged) is a simple
AI-native language for writing, checking, and safely running
AI-agent and backend applications — and building them as native
binaries.

```zepa
fn greet(name):
    return "Hello, " + name + "!"

let people = ["Aung", "May", "Smith"]
for person in people:
    say greet(person)
```

## Features

- **Syntax highlighting** for `.zp` files (TextMate grammar, synced
  with [ZepaLang-Dev/zepa-grammar](https://github.com/ZepaLang-Dev/zepa-grammar))
- **Snippets** — `fn`, `class`, `if`, `for`, `while`, `try`, `say`,
  `assert`
- **Language server** (`zepa lsp`): diagnostics, completion, hover,
  go-to-definition, rename, document symbols, and formatting
- **Run button** in the editor title bar and context menu
- **Commands** for run, workspace check, format, doctor, and
  restarting the language server
- **Bracket matching, auto-closing pairs, and indentation rules**
  for Zepa's colon-and-indent syntax
- Works in **English and Myanmar** documentation:
  [Zepa Docs](https://zepalang-dev.github.io/Zepa-Docs/site/index.html)

Highlighting and snippets work with no other install. LSP features
and the run/check/format commands need the `zepa` binary (below).

## Requirements

Install Zepa and put `zepa` on your PATH, or point the `zepa.path`
setting at the binary:

- Source: <https://github.com/hidecard/zepa>
- Latest published release: <https://github.com/hidecard/zepa/releases/tag/v2.11.19>
  — v2.11.19 was published under the former Zap name, so its native
  archives (Linux x86_64, macOS ARM64, Windows x86_64, with SHA-256
  checksums and signatures) contain a `zap` binary; point
  `zepa.path` at it, or build the current `zepa` binary from source.
  There is no macOS x64 archive in v2.11.19; Intel Mac users can
  build from source.

Verify in a terminal:

```sh
zepa --version
```

## Commands

Open the Command Palette (`Ctrl+Shift+P` / `Cmd+Shift+P`):

| Command | What it does |
|---|---|
| **Zepa: Run Current File** | Saves and runs `zepa run <file>`, output in the Zepa panel |
| **Zepa: Check Workspace** | Runs `zepa check --json` on the workspace folder |
| **Zepa: Format Current File** | Runs `zepa fmt <file>` |
| **Zepa: Doctor** | Shows `zepa doctor --json` when the CLI supports it, otherwise binary path + version |
| **Zepa: Restart Language Server** | Restarts `zepa lsp` |

## Settings

| Setting | Default | Meaning |
|---|---|---|
| `zepa.path` | `zepa` | Binary name on PATH, or absolute path to the `zepa` binary |
| `zepa.lsp.enabled` | `true` | Start `zepa lsp` for diagnostics, completion, hover, and formatting |
| `zepa.check.onSave` | `false` | Run `zepa check --json` on save and show failures in the Zepa output channel |
| `zepa.trace.server` | `off` | LSP tracing: `off`, `messages`, or `verbose` |

Example `settings.json`:

```json
{
  "zepa.path": "/usr/local/bin/zepa",
  "zepa.check.onSave": true
}
```

Upgrading from the Zap-named 0.1.0? Your existing `zap.path`,
`zap.lsp.enabled`, and `zap.check.onSave` settings are still read as
fallbacks until you set the `zepa.*` equivalents, and workspaces with
a legacy `zap.toml` still activate the extension.

## Getting started

1. Install this extension and the `zepa` binary (above).
2. Create `hello.zp` with the example at the top of this page.
3. Click the **▶ Run** button in the editor title bar, or run
   **Zepa: Run Current File** from the Command Palette.
4. Learn the language step by step (English + Myanmar):
   <https://zepalang-dev.github.io/Zepa-Docs/site/index.html>
5. Browse real projects:
   [zepa-samples](https://github.com/ZepaLang-Dev/zepa-samples) ·
   [zepa-starter](https://github.com/ZepaLang-Dev/zepa-starter) ·
   [SDKs (JS / Python / Go / Rust)](https://github.com/ZepaLang-Dev)

## Troubleshooting

- **No diagnostics or completion** — the language server could not
  start. Check `zepa --version` works in a terminal, or set
  `zepa.path` to the binary's absolute path, then run
  **Zepa: Restart Language Server**. The **Zepa** output channel
  shows the exact start error. Highlighting and snippets keep
  working without the binary.
- **Run/check says the binary was not found** — same fix: install
  Zepa or set `zepa.path`.
- **Formatting does nothing** — make sure the file is saved and the
  binary supports `zepa fmt`; check the Zepa output channel.

## Known limitations

Zepa v2.11.19 (published as Zap) is **B4-certified** (acceptance
contract; VM 66/66 opcodes, builtins 31/31, seed evidence on
Linux/Windows/macOS), but it is not yet fully self-hosted: the
shipped CLI is the Rust reference (`self_hosted=false`), and parser /
type inference / typed IR / diagnostics are still being completed.
Diagnostics in this extension are only as complete as the CLI's.
See the
[feature matrix](https://zepalang-dev.github.io/Zepa-Docs/site/en/19-feature-matrix.html)
and [compiler status](https://zepalang-dev.github.io/Zepa-Docs/site/en/20-compiler-status.html)
for exactly what is tested, partial, or planned.

## Links

- Docs (English + Myanmar): <https://zepalang-dev.github.io/Zepa-Docs/site/index.html>
- Language repository: <https://github.com/hidecard/zepa>
- Organization: <https://github.com/ZepaLang-Dev>
- Extension source: <https://github.com/ZepaLang-Dev/zepa-vscode-extension>
- Issues: <https://github.com/ZepaLang-Dev/zepa-vscode-extension/issues>

## License

MIT — see [LICENSE](LICENSE).
