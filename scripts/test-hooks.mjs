import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { promisify } from "node:util";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "@capy/plugin-sdk") {
      return { url: "data:text/javascript,export%20const%20definePlugin%20%3D%20plugin%20%3D%3E%20plugin", shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});

const { default: plugin } = await import("../plugins/capy-hooks/hooks.ts");
const { beforeTool, beforeCompact, stop } = plugin.hooks;
const run = (command, args, options) => promisify(execFile)(command, args, options)
  .then(result => ({ ...result, exitCode: 0, timedOut: false }),
    error => ({ exitCode: error.code, stdout: error.stdout ?? "", stderr: error.stderr ?? "", timedOut: error.killed }));

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "pstack-hooks-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const repoDir = join(root, "repo");
  await mkdir(repoDir);
  const env = { PATH: process.env.PATH, HOME: root, GIT_CONFIG_NOSYSTEM: "1", GIT_CONFIG_GLOBAL: "/dev/null", GIT_TERMINAL_PROMPT: "0" };
  const ctx = {
    repoDir, pluginDataDir: join(root, "data"), threadId: "thread-1",
    exec: (command, args, { cwd = repoDir, timeoutMs = 2000 } = {}) => run(command, args, { cwd, env, timeout: timeoutMs }),
  };
  async function git(...args) {
    const result = await ctx.exec("git", args);
    assert.equal(result.exitCode, 0, result.stderr);
  }
  await git("init", "-b", "main", "--template=");
  const source = join(repoDir, "two words.ts");
  await writeFile(source, "export const a = 1;\n");
  await git("add", "--", "two words.ts");
  return { root, ctx, git, source };
}

test("static hook registration follows the Capy contract", () => {
  assert.equal(plugin.name, "pstack-capy-hooks");
  assert.deepEqual(Object.keys(plugin.hooks), ["beforeTool", "beforeCompact", "stop"]);
  assert.deepEqual(beforeTool.match, ["bash"]);
  assert.equal(beforeTool.onFailure, "block");
  assert.equal(stop.onFailure, undefined);
  assert.ok(beforeTool.timeoutSeconds <= 300 && beforeCompact.timeoutSeconds <= 60 && stop.timeoutSeconds <= 300);
});

for (const [command, expected] of [
  ["git push --force origin topic", /never push/],
  ["git push -vf origin topic", /never push/],
  ["git push -f --dry-run origin topic", /never push/],
  ["GIT_OPTIONAL_LOCKS=0 command git -c color.ui=false push origin topic --force", /never push/],
  ["git reset --hard HEAD", /discard work/],
  ["( command git --no-pager reset '--hard' )", /discard work/],
  ["true && /usr/bin/git push origin main", /Lander-only/],
  ["git push origin 'topic:refs/heads/master'", /Lander-only/],
  ["git push --repo=origin 'HEAD:main'", /Lander-only/],
  ["git push --repo origin 'HEAD:main'", /Lander-only/],
  ["git push --delete origin refs/heads/main", /Lander-only/],
  ["git push origin :master", /Lander-only/],
  ["git push origin --all", /Lander-only/],
  ["git push origin --mirror", /Lander-only/],
  ["git push origin :", /Lander-only/],
  ["git push origin '+refs/heads/*:refs/heads/*'", /Lander-only/],
  ["PSTACK_ALLOW_PROTECTED_PUSH=1 git push -f origin main", /never push/],
  ["PSTACK_ALLOW_PROTECTED_PUSH=1 git reset --hard", /discard work/],
  ["PSTACK_ALLOW_PROTECTED_PUSH=1; git push origin main", /Lander-only/],
  ["PSTACK_ALLOW_PROTECTED_PUSH=1 PSTACK_ALLOW_PROTECTED_PUSH=0 git push origin main", /Lander-only/],
  ["git push origin \"$SOME_REF\"", /cannot verify/],
  ["git pu\\\nsh origin m\"ai\"n", /Lander-only/],
]) {
  test(`beforeTool blocks ${command}`, async () => {
    const ctx = { exec: () => assert.fail("explicit rejection needs no child process") };
    assert.match((await beforeTool.run({ tool: "bash", input: { command } }, ctx)).block, expected);
  });
}

test("beforeTool allows non-bash, benign text, and an explicit one-command bypass", async () => {
  const ctx = { exec: () => assert.fail("must not inspect a Git repo") };
  assert.equal(await beforeTool.run({ tool: "read", input: {} }, ctx), undefined);
  for (const command of [
    "echo 'git push --force origin main'; git diff",
    "true # git reset --hard",
    "git reset --soft HEAD",
    "git reset -- --hard",
    "PSTACK_ALLOW_PROTECTED_PUSH=1 git push origin HEAD:refs/heads/main",
  ]) assert.equal(await beforeTool.run({ tool: "bash", input: { command } }, ctx), undefined, command);
});

test("beforeTool checks implicit and configured pushes against real Git state", async t => {
  const { root, ctx, git } = await fixture(t);
  const check = command => beforeTool.run({ tool: "bash", input: { command } }, ctx);
  assert.match((await check("git push")).block, /Lander-only/);
  assert.match((await check("git push origin HEAD")).block, /Lander-only/);
  assert.match((await check(`cd "${root}" && git -C repo push`)).block, /Lander-only/);
  await git("symbolic-ref", "HEAD", "refs/heads/topic");
  for (const command of [
    "git push", "git push origin HEAD", "git push -u origin topic",
    "git push --force-with-lease=refs/heads/topic:abc origin HEAD:refs/heads/topic",
    "git push --force-if-includes origin topic && test -f README.md",
    "git push -o 'flag --force' origin topic", "git push origin --tags",
    "git push origin refs/tags/main", "git push origin tag master",
  ]) assert.equal(await check(command), undefined, command);
  await git("config", "push.default", "matching");
  assert.match((await check("git push")).block, /Lander-only/);
  await git("config", "push.default", "nothing");
  assert.equal(await check("git push"), undefined);
  await git("config", "push.default", "upstream");
  await git("config", "branch.topic.merge", "refs/heads/main");
  assert.match((await check("git push")).block, /Lander-only/);
  await git("config", "branch.topic.pushRemote", "fork");
  await git("config", "remote.fork.push", "HEAD:refs/heads/master");
  assert.match((await check("git push")).block, /Lander-only/);
  await git("config", "remote.fork.push", "HEAD:refs/heads/topic");
  assert.equal(await check("git push"), undefined);
  await git("config", "remote.fork.mirror", "true");
  assert.match((await check("git push fork topic")).block, /Lander-only/);
});

test("beforeTool refuses an unresolved implicit branch lookup", async () => {
  const event = { tool: "bash", input: { command: "git push" } };
  const output = (exitCode, timedOut = false) => ({ exitCode, timedOut, stdout: "" });
  assert.match((await beforeTool.run(event, { exec: async () => output(1, true) })).block, /cannot verify/);
  assert.match((await beforeTool.run(event, { exec: async () => output(1) })).block, /cannot verify/);
  assert.match((await beforeTool.run(event, {
    exec: async (_tool, args) => args.includes("remote.origin.push") ? output(2) : output(1),
  })).block, /cannot verify/);
});

test("beforeCompact retains active state and bounded recent rows on soft and hard triggers", async t => {
  const { ctx } = await fixture(t);
  const state = join(ctx.repoDir, ".pstack");
  const older = `old\t${"x".repeat(4000)}\n`;
  await mkdir(state);
  await writeFile(join(state, "active.json"), JSON.stringify({ playbook: "hillclimb\nnew line", goal: "p95", ignored: "secret-example" }));
  await writeFile(join(state, "decision.tsv"), `${older}${older}latest\tkept\n`);
  await writeFile(join(ctx.repoDir, "decision.tsv"), "not the canonical log\n");
  for (const trigger of ["soft", "hard"]) {
    const result = await beforeCompact.run({ trigger }, ctx);
    assert.match(result.context, /Playbook: hillclimb new line\nGoal: p95/);
    assert.match(result.context, /\.pstack\/decision\.tsv/);
    assert.match(result.context, /latest\tkept/);
    assert.doesNotMatch(result.context, /secret-example|not the canonical log/);
    assert.ok(result.context.length < 5_000);
    assert.equal(result.defer, undefined);
  }
});

test("beforeCompact tolerates absence, invalid state, symlinks, and fallback logs", async t => {
  const { ctx, root } = await fixture(t);
  assert.equal(await beforeCompact.run({ trigger: "soft" }, ctx), undefined);
  const state = join(ctx.repoDir, ".pstack");
  const elsewhere = join(root, "outside");
  await mkdir(elsewhere);
  await writeFile(join(elsewhere, "active.json"), '{"goal":"not inside the repo"}');
  await symlink(elsewhere, state);
  assert.equal(await beforeCompact.run({ trigger: "soft" }, ctx), undefined);
  await rm(state);
  await mkdir(state);
  await writeFile(join(state, "active.json"), "{bad");
  await symlink(join(elsewhere, "active.json"), join(ctx.repoDir, "decision.tsv"));
  await writeFile(join(ctx.repoDir, "decisions.tsv"), "latest\tverification\n");
  assert.match((await beforeCompact.run({ trigger: "hard" }, ctx)).context, /decisions\.tsv.*\nlatest\tverification/);
});

test("beforeCompact keeps a root log but ignores oversized state and a truncated single row", async t => {
  const { ctx } = await fixture(t);
  await mkdir(join(ctx.repoDir, ".pstack"));
  await writeFile(join(ctx.repoDir, ".pstack/active.json"), JSON.stringify({ goal: "x".repeat(5_000) }));
  await writeFile(join(ctx.repoDir, ".pstack/decision.tsv"), "x".repeat(5_000));
  await writeFile(join(ctx.repoDir, "decision.tsv"), "latest\troot log\n");
  const result = await beforeCompact.run({ trigger: "soft" }, ctx);
  assert.match(result.context, /from decision\.tsv.*\nlatest\troot log/);
  assert.doesNotMatch(result.context, /Goal:|xxxx/);
});

test("stop nudges once for staged or unstaged tracked code and not for docs or untracked code", async t => {
  const { ctx, git, source } = await fixture(t);
  const event = { reason: "message_agent", attempt: 1, maxAttempts: 3 };
  assert.match((await stop.run(event, ctx)).block, /prove-it-works/);
  assert.equal(await stop.run(event, ctx), undefined);
  assert.equal(await stop.run({ ...event, attempt: 2 }, { ...ctx, exec: () => assert.fail("retry should not run git") }), undefined);
  await git("rm", "--cached", "--", "two words.ts");
  await writeFile(join(ctx.repoDir, "README.md"), "docs only\n");
  await git("add", "README.md");
  assert.equal(await stop.run(event, ctx), undefined);
  await git("add", "--", "two words.ts");
  await writeFile(source, "export const a = 2;\n");
  assert.match((await stop.run({ ...event, attempt: 0 }, ctx)).block, /prove-it-works/);
  assert.equal(await stop.run(event, ctx), undefined);
  assert.match((await stop.run(event, { ...ctx, threadId: "another-thread" })).block, /prove-it-works/);
});

test("stop fails open when Git cannot report tracked paths", async () => {
  const event = { reason: "end_turn", attempt: 0, maxAttempts: 3 };
  for (const status of [{ exitCode: 128 }, { exitCode: 0, timedOut: true }]) {
    assert.equal(await stop.run(event, { exec: async () => status }), undefined);
  }
});

test("a stop marker storage failure is left to Capy's documented fail-open policy", async t => {
  const { ctx, root } = await fixture(t);
  const pluginDataDir = join(root, "unusable");
  await writeFile(pluginDataDir, "not a directory");
  await assert.rejects(stop.run({ reason: "end_turn", attempt: 1, maxAttempts: 3 }, { ...ctx, pluginDataDir }),
    { code: "ENOTDIR" });
});
