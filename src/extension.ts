// ZepaLang for VS Code — VS Code extension (ZepaLang-Dev/zepa-vscode-extension).
// LSP features come from `zepa lsp` (stdio). Commands shell out to the
// zepa CLI without a shell.
import * as vscode from "vscode";
import { spawn } from "child_process";
import {
  LanguageClient,
  LanguageClientOptions,
  ServerOptions,
  TransportKind,
} from "vscode-languageclient/node";

let client: LanguageClient | undefined;
let output: vscode.OutputChannel;

// Read a zepa.* setting, falling back to the pre-rename zap.* setting
// only when the user has not explicitly set the zepa.* one.
function setting<T>(key: string, fallback: T): T {
  const cfg = vscode.workspace.getConfiguration("zepa");
  const inspected = cfg.inspect<T>(key);
  const explicit =
    inspected?.workspaceFolderValue ??
    inspected?.workspaceValue ??
    inspected?.globalValue;
  if (explicit !== undefined) return explicit;
  const legacy = vscode.workspace
    .getConfiguration("zap")
    .inspect<T>(key);
  const legacyValue =
    legacy?.workspaceFolderValue ??
    legacy?.workspaceValue ??
    legacy?.globalValue;
  return legacyValue ?? cfg.get<T>(key, fallback);
}

function zepaPath(): string {
  return setting<string>("path", "zepa");
}

function runZepa(args: string[], cwd?: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(zepaPath(), args, { cwd, shell: false });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => resolve({ code: -1, stdout, stderr: String(err) }));
    child.on("close", (code) => resolve({ code: code ?? -1, stdout, stderr }));
  });
}

async function startLsp(context: vscode.ExtensionContext): Promise<void> {
  if (!setting<boolean>("lsp.enabled", true)) return;
  const serverOptions: ServerOptions = {
    command: zepaPath(),
    args: ["lsp"],
    transport: TransportKind.stdio,
  };
  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: "file", language: "zepa" }],
    outputChannel: output,
  };
  client = new LanguageClient("zepa", "Zepa Language Server", serverOptions, clientOptions);
  context.subscriptions.push(client);
  try {
    await client.start();
  } catch (err) {
    output.appendLine(`zepa lsp failed to start (${zepaPath()}): ${String(err)}`);
    output.appendLine("Install Zepa or set zepa.path. Highlighting/snippets still work.");
  }
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  output = vscode.window.createOutputChannel("Zepa");
  context.subscriptions.push(output);
  await startLsp(context);

  context.subscriptions.push(
    vscode.commands.registerCommand("zepa.runFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      await editor.document.save();
      const file = editor.document.uri.fsPath;
      const { code, stdout, stderr } = await runZepa(["run", file]);
      output.show(true);
      output.appendLine(`$ zepa run ${file}`);
      if (stdout) output.append(stdout);
      if (stderr) output.append(stderr);
      output.appendLine(`[exit ${code}]`);
    }),
    vscode.commands.registerCommand("zepa.checkWorkspace", async () => {
      const folder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? ".";
      const { code, stdout, stderr } = await runZepa(["check", "--json", folder]);
      output.show(true);
      output.appendLine(stdout || stderr);
      void vscode.window.showInformationMessage(
        code === 0 ? "Zepa check: ok" : "Zepa check: problems found (see Zepa output)",
      );
    }),
    vscode.commands.registerCommand("zepa.fmtFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      await editor.document.save();
      const { code, stderr } = await runZepa(["fmt", editor.document.uri.fsPath]);
      if (code !== 0) void vscode.window.showErrorMessage(`zepa fmt failed: ${stderr}`);
    }),
    vscode.commands.registerCommand("zepa.doctor", async () => {
      const { code, stdout, stderr } = await runZepa(["doctor", "--json"]);
      output.show(true);
      if (code === 0 && stdout) {
        output.appendLine(stdout);
        return;
      }
      // Older binaries have no `doctor` command yet — fall back to
      // version info instead of showing a raw usage error.
      const version = await runZepa(["--version"]);
      output.appendLine(`zepa binary: ${zepaPath()}`);
      output.appendLine((version.stdout || version.stderr || "zepa binary not found").trim());
      output.appendLine(
        "Note: `zepa doctor --json` needs a newer Zepa CLI; highlighting, snippets, LSP, run, check, and fmt work without it.",
      );
      if (stderr) output.appendLine(stderr.trim());
    }),
    vscode.commands.registerCommand("zepa.restartLsp", async () => {
      if (client) await client.stop().catch(() => undefined);
      client = undefined;
      await startLsp(context);
    }),
    vscode.workspace.onDidSaveTextDocument(async (doc) => {
      if (doc.languageId !== "zepa") return;
      if (!setting<boolean>("check.onSave", false)) return;
      const { code, stdout } = await runZepa(["check", "--json", doc.uri.fsPath]);
      if (code !== 0) {
        output.appendLine(stdout);
        output.show(true);
      }
    }),
  );
}

export async function deactivate(): Promise<void> {
  if (client) await client.stop().catch(() => undefined);
}
