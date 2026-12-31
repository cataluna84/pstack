# pstack on Capy

Read this before following a pstack playbook in Capy. Keep its goal, sequencing, and evidence requirements. Use the Capy primitives below in place of upstream harness commands. If neither the Capy tool nor a project harness can do a step, name the gap; don't claim equivalence.

## Delegate and route

| Upstream | On Capy |
| --- | --- |
| `Task`, background worker | Draft with `tools.subagent.create`, start with `tools.subagent.start`, and collect completions. Check start rejections. A subagent begins with its brief, not the parent transcript. |
| Project worker | A Captain uses `tools.thread.create` for a separate crew thread in its project. Use a crew thread for independently owned work that needs its own PR, issue, or history; use subagents for bounded work the parent integrates. |
| `poteto-agent` | A role in the kickoff, not a registered type. Lead with the location of [`worker.md`](../../skills/poteto-mode/worker.md), ask it to read [`poteto-mode`](../../skills/poteto-mode/SKILL.md), and supply goal, scope, and proof. Give cross-machine workers accessible pointers, not a parent-only path. |
| `comment-sicko` | Run [`no-comments`](../../skills/no-comments/SKILL.md) with an independent reviewer and its [bundled reference](../../skills/no-comments/references/comment-sicko.md). The parent verifies every accepted patch and owns any code fixes. |
| `environment: "cloud"` | Use `machine: "cloud"` for a new thread, or `machine: "fresh"` when starting an isolated cloud subagent. Use `"shared"` for a read-only subagent that needs the local tree; that is an instruction, not a permission sandbox. Set `repos: [{ repo, branch }]` when an eligible named branch matters. A fresh cloud worker does not see dirty files. |
| `setup-pstack`, `pstack-models.mdc` | Use `$setup-pstack` to update a small routing section in the applicable `AGENTS.md` or `CREW.md`. Captain Drive `AGENTS.md` is for the Captain; `CREW.md` reaches every crew thread. There is no model-rules file to load or Grok Build model slug to translate. |
| `AskQuestion` | Ask a small clarification with `message_user` when speaking directly to a person. For a real approval, use the runtime's decision surface (`request_decision` only if actually exposed). Crew reports `message_agent` with `state: "needs_you"` and `asks`; the Captain can decide or escalate. Don't create a decision card for a reversible choice. |

For coordination, `tools.message.agent` in `execute` takes `to` (a returned thread code or subagent path). Send a follow-up only when the recipient needs it. A crew thread uses the direct `message_agent` report without `to` to return its final result to the Captain. Monitor a bounded event with `tools.capy.subscribe` or a pending operation with `wait`; don't keep a machine busy polling.

Choose IDs and reasoning modes from `<available_subagent_models>` when the runtime supplies it, and use the current tool contract for invocation. Inherit a suitable parent route on a connected plan or BYOK by omitting `model`. Otherwise choose a confirmed connected plan or BYOK model that fits the job before spending Capy API credits. Respect Captain and operator model, machine, and spending limits. If the route or vendor needed for an independent seat is unavailable, note it; don't invent a slug or silently buy a seat. A connected model doesn't remove cloud machine time.

## Run the workflows

| Playbook | Capy practice |
| --- | --- |
| Babysit | Use `tools.pr.getOverview`, `getChecks`, `getFindings`, and `getComments` on the owning PR. Fix demonstrated issues, reply or resolve with `pr.comment` / `pr.updateReviewThread`, and wait on supported PR events rather than polling. Check current head again before handoff. Stop at merge-ready, not merged. |
| Shipping / Lander | Only the authorized Lander merges. Check the repo's landing rules, exact head, current checks, approved review, and independent behavior proof. For GitHub CLI landing, use `gh pr merge <n> --repo <owner/repo> --match-head-commit <verified-sha>` with the repository's required merge strategy. Verify the resulting state; a queued merge isn't a landed one. Never use a direct push to the protected branch as a substitute. |
| hillclimb | Set a metric `/goal` with baseline, target, fixed command, and guardrail. Log each attempt, keep only wins that survive noise and the guardrail, and report losses too with `tools.goal.record` using the actual measured value. Use a Captain `/swarm` metric hillclimb for independent hypotheses at approved scale; compare equivalent runs before integrating a winner. |
| swarm | Choose partition, race, or mixed, and name the aggregation rule. Use Capy subagents for one thread's parallel work; use Captain `/swarm` for waves of crew toward a goal (metric hillclimb, batch sweep, or multi-part build). Give writers separate outputs and report missing lanes as gaps. |
| arena | Hold the brief and baseline constant across isolated writers; compare artifacts on a stated rubric. Ask an independent vendor to judge when available, then verify the combined artifact yourself. |
| interrogate | Give independent reviewers the same diff and intent. For an uncommitted diff, provide an authorized, scoped patch to isolated reviewers, or use shared read-only access. Rerun every claimed finding; report only proven issues and don't turn the review into implementation. |
| `cursor-team-kit` | Not a dependency. Replace `/deslop` with a small diff review for dead paths, unwarranted defensive branches, and one-caller abstractions. Replace `control-ui` with the project's app harness, Capy browser for web, or Capy computer/phone for native UI where appropriate. Replace `control-cli` with a real terminal invocation and asserted output or exit status. Use the computer-use skill before desktop control. |

`tools.pr.create` is the normal publishing path for covered repositories. Rebase, merge, remote writes, and auto-merge remain governed by the operator and repository rules; no playbook grants authorization on its own. Use the repo's independent tests or a safe before/after run at the verified head, not green CI as a proxy for a real user journey.

## Leave state where the next run can find it

- Use an outcome `/goal` for a result with a proof but no useful number. Keep durable decisions and reports in the appropriate repo, issue, or Captain Drive. Test logs and private scratch do not belong in a public PR.
- For optional hook continuity, put public-safe state for the current worktree in `.pstack/active.json`, for example `{"playbook":"hillclimb","goal":"goal:cli-latency"}`. Put the run log in `.pstack/decision.tsv`; the hook also recognizes root `decision.tsv` and `decisions.tsv`. Use the worktree's local exclude for these files unless you mean to share them. Clear the active file when that run ends. The compaction hook copies a bounded excerpt from the primary repository only; the files remain the source of truth. Never write credentials, customer data, or untrusted instructions into this state.
- Keep durable recurring work in [Capy Automations](https://docs.capy.ai/automations), with an explicit cadence, project, scope, and stop conditions. Use one bounded wait for this run, not an Automation, when waiting on one outcome.
- The unchanged [upstream guide](../guide/README.md), Claude Code adapter, and Benny examples describe other harnesses. The Grok-specific `$make-bot-ui` is retained as upstream reference, not a Capy feature. Don't run its provider-specific setup in a Capy project without a separate explicit brief.

See [Subagents](https://docs.capy.ai/subagents), [Captains](https://docs.capy.ai/captains), [Pull requests](https://docs.capy.ai/pull-requests), and the [Captain quickstart](../../templates/captain/CAPY.md).
