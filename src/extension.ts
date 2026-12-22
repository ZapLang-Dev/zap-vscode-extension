// Zepa VSCode extension — Org scaffold (ZepaLang-Dev/zepa-vscode-extension).
// LSP features come from `zepa lsp` (stdio). Commands shell out to the
// zepa CLI without a shell. Reconcile with the mature custom client in
// hidecard/zepa vscode-extension/ before marketplace publish (see AUDIT).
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

function zepaPath(): string {
  return vscode.workspace.getConfiguration("zepa").get<string>("path", "zepa");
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
  const cfg = vscode.workspace.getConfiguration("zepa");
  if (!cfg.get<boolean>("lsp.enabled", true)) return;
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
      const { stdout, stderr } = await runZepa(["doctor", "--json"]);
      output.show(true);
      output.appendLine(stdout || stderr);
    }),
    vscode.commands.registerCommand("zepa.restartLsp", async () => {
      if (client) await client.stop().catch(() => undefined);
      client = undefined;
      await startLsp(context);
    }),
    vscode.workspace.onDidSaveTextDocument(async (doc) => {
      if (doc.languageId !== "zepa") return;
      if (!vscode.workspace.getConfiguration("zepa").get<boolean>("check.onSave", false)) return;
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
