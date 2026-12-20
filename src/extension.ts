// Zap VSCode extension — Org scaffold (ZapLang-Dev/zap-vscode-extension).
// LSP features come from `zap lsp` (stdio). Commands shell out to the
// zap CLI without a shell. Reconcile with the mature custom client in
// hidecard/zap vscode-extension/ before marketplace publish (see AUDIT).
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

function zapPath(): string {
  return vscode.workspace.getConfiguration("zap").get<string>("path", "zap");
}

function runZap(args: string[], cwd?: string): Promise<{ code: number; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(zapPath(), args, { cwd, shell: false });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d.toString()));
    child.stderr.on("data", (d) => (stderr += d.toString()));
    child.on("error", (err) => resolve({ code: -1, stdout, stderr: String(err) }));
    child.on("close", (code) => resolve({ code: code ?? -1, stdout, stderr }));
  });
}

async function startLsp(context: vscode.ExtensionContext): Promise<void> {
  const cfg = vscode.workspace.getConfiguration("zap");
  if (!cfg.get<boolean>("lsp.enabled", true)) return;
  const serverOptions: ServerOptions = {
    command: zapPath(),
    args: ["lsp"],
    transport: TransportKind.stdio,
  };
  const clientOptions: LanguageClientOptions = {
    documentSelector: [{ scheme: "file", language: "zap" }],
    outputChannel: output,
  };
  client = new LanguageClient("zap", "Zap Language Server", serverOptions, clientOptions);
  context.subscriptions.push(client);
  try {
    await client.start();
  } catch (err) {
    output.appendLine(`zap lsp failed to start (${zapPath()}): ${String(err)}`);
    output.appendLine("Install Zap or set zap.path. Highlighting/snippets still work.");
  }
}

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  output = vscode.window.createOutputChannel("Zap");
  context.subscriptions.push(output);
  await startLsp(context);

  context.subscriptions.push(
    vscode.commands.registerCommand("zap.runFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      await editor.document.save();
      const file = editor.document.uri.fsPath;
      const { code, stdout, stderr } = await runZap(["run", file]);
      output.show(true);
      output.appendLine(`$ zap run ${file}`);
      if (stdout) output.append(stdout);
      if (stderr) output.append(stderr);
      output.appendLine(`[exit ${code}]`);
    }),
    vscode.commands.registerCommand("zap.checkWorkspace", async () => {
      const folder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? ".";
      const { code, stdout, stderr } = await runZap(["check", "--json", folder]);
      output.show(true);
      output.appendLine(stdout || stderr);
      void vscode.window.showInformationMessage(
        code === 0 ? "Zap check: ok" : "Zap check: problems found (see Zap output)",
      );
    }),
    vscode.commands.registerCommand("zap.fmtFile", async () => {
      const editor = vscode.window.activeTextEditor;
      if (!editor) return;
      await editor.document.save();
      const { code, stderr } = await runZap(["fmt", editor.document.uri.fsPath]);
      if (code !== 0) void vscode.window.showErrorMessage(`zap fmt failed: ${stderr}`);
    }),
    vscode.commands.registerCommand("zap.doctor", async () => {
      const { stdout, stderr } = await runZap(["doctor", "--json"]);
      output.show(true);
      output.appendLine(stdout || stderr);
    }),
    vscode.commands.registerCommand("zap.restartLsp", async () => {
      if (client) await client.stop().catch(() => undefined);
      client = undefined;
      await startLsp(context);
    }),
    vscode.workspace.onDidSaveTextDocument(async (doc) => {
      if (doc.languageId !== "zap") return;
      if (!vscode.workspace.getConfiguration("zap").get<boolean>("check.onSave", false)) return;
      const { code, stdout } = await runZap(["check", "--json", doc.uri.fsPath]);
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
