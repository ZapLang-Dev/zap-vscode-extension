// Manifest sanity without VSCode: node test/manifest.test.js
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
// Marketplace identity must not change on update, or it becomes a new listing.
assert.strictEqual(pkg.name, "zaplang-support");
assert.strictEqual(pkg.publisher, "ArkarYan");
assert.strictEqual(pkg.displayName, "ZepaLang for VS Code");
assert.strictEqual(pkg.version, "0.1.1");
assert.ok(pkg.description.includes("Zepa programming language (.zp)"));
assert.strictEqual(pkg.contributes.languages[0].id, "zepa");
assert.ok(pkg.contributes.languages[0].extensions.includes(".zp"));
for (const rel of [
  pkg.contributes.languages[0].configuration,
  pkg.contributes.grammars[0].path,
  pkg.contributes.snippets[0].path,
  pkg.icon,
]) {
  const p = path.join(root, rel);
  assert.ok(fs.existsSync(p), `missing ${rel}`);
  if (rel.endsWith(".json")) JSON.parse(fs.readFileSync(p, "utf8"));
}
const cmds = pkg.contributes.commands.map((c) => c.command);
for (const c of ["zepa.runFile", "zepa.checkWorkspace", "zepa.fmtFile", "zepa.doctor", "zepa.restartLsp"]) {
  assert.ok(cmds.includes(c), `missing command ${c}`);
}
for (const cmd of pkg.contributes.commands) {
  assert.ok(cmd.title.startsWith("Zepa: "), `command title not rebranded: ${cmd.title}`);
}
const props = pkg.contributes.configuration.properties;
assert.strictEqual(props["zepa.path"].default, "zepa");
assert.ok(pkg.activationEvents.includes("onLanguage:zepa"));
assert.ok(pkg.activationEvents.includes("workspaceContains:zepa.toml"));
assert.ok(pkg.activationEvents.includes("workspaceContains:zap.toml"), "legacy zap.toml activation");
const grammar = JSON.parse(fs.readFileSync(path.join(root, "syntaxes/zepa.tmLanguage.json"), "utf8"));
assert.strictEqual(grammar.scopeName, "source.zepa");
assert.strictEqual(grammar.name, "Zepa");
const snippets = JSON.parse(fs.readFileSync(path.join(root, "snippets/zepa.json"), "utf8"));
assert.ok(!JSON.stringify(snippets).includes("say("), "say is a statement keyword, not a builtin");
console.log("manifest ok:", cmds.length, "commands,", pkg.displayName, pkg.version);
