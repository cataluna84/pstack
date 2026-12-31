# pstack for Capy

Lauren Tan’s pstack, adapted for Capy. Start with a goal and a check. Delegate one well-scoped job at a time. Verify the artifact before you call it done.

Disclosure: I'm a Capy Ambassador and get Capy Max free.

## Walkthrough video

[![Beginner to Advanced with pstack on Capy (6:53 walkthrough)](assets/walkthrough-thumbnail.jpg)](https://youtu.be/9KfsGBUwDbo)

[Watch on YouTube (6:53, 1080p with live captions)](https://youtu.be/9KfsGBUwDbo) · [Download 1080p MP4 & SRT captions (Release v0.15.51-capy.1)](https://github.com/cataluna84/pstack/releases/tag/v0.15.51-capy.1)

## Install on Capy

| Plugin | Install after publication | What it adds |
| --- | --- | --- |
| **pstack for Capy** | [Add skills](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack) | Skills only. Eligible for Marketplace submission; not a listing or endorsement. |
| **pstack Shift-Left Hooks** | [Add optional hooks](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack/tree/main/plugins/capy-hooks) | Guards destructive Git calls, retains worktree state during compaction, and nudges verification. Not a Marketplace plugin. |

If the install link does not prefill, use **Settings → MCP & plugins → Add your own → GitHub repository** and paste the repository URL or the hooks folder's `/tree/main/plugins/capy-hooks` URL. Start with **Only me** on a test project for hooks; review the code before adding it. After installing the skills, start a cloud thread and try:

> $poteto-mode Find what makes the CLI slow on the checked-in fixture. Stop at one measured bottleneck and a command I can rerun.

[Capy adapter](docs/harness/capy.md) · [Captain quickstart](templates/captain/CAPY.md) · [Mirror policy](MIRROR.md) · [Sync setup](templates/automations/sync-pstack.md) · [Sync log](SYNC-LOG.md)

## Two wings, one landing path

```mermaid
flowchart TD
    Captain[Capy Captain / Goals] --> Researcher[Researcher]
    Captain --> EM[Engineering Manager]
    Researcher --> Backlog
    Researcher --> Research
    Researcher --> Formalizer
    EM --> Executor
    EM --> Perf[Perf Demon]
    EM --> Lander
    Formalizer -->|testable brief| Executor
    Executor -->|PR head and self-proof| Perf
    Perf -->|independent verdict| Lander
    Lander -->|authorized PR merge only| Main[main]
```

The boxes are roles in short-lived crew threads, not separate identities. Use repository branch protection as the enforcement boundary; the hooks are local guardrails.

## What is upstream?

- `upstream` mirrors the public [`cursor/plugins/pstack`](https://github.com/cursor/plugins/tree/main/pstack) subtree verbatim. The skills, playbooks, and principles are Lauren Tan’s work, distributed under the original [MIT license](LICENSE).
- `main` adds the Capy harness adapter, three starter skills (`design-principles`, `project-goals`, `empirical-research`), the standalone hooks, the Captain and Automation templates, and mirror checks. It adapts Grok Build-specific calls where Capy uses a different tool or workflow. See [MIRROR.md](MIRROR.md) for the split.

## All 63 skills

Click a skill to read its instructions, or type its `$name` in Capy. **Direct** means you ask for that workflow. **Mode** means `$poteto-mode` normally picks it when the task calls for it, but you can ask for it directly. **Reference** marks a workflow for another platform.

**Upstream** skill folders are unchanged. **Capy-adapted** folders contain changes for Capy. **Capy-edition** skills are new to this mirror. Follow the [Capy adapter](docs/harness/capy.md) when an upstream skill names another platform's tools.

### Core entry points and setup

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$poteto-mode`](skills/poteto-mode/SKILL.md) | Capy-adapted | Direct | Start a task with a goal and a check. The mode picks a playbook, delegates bounded work, and verifies the result. |
| [`$poteto-help`](skills/poteto-help/SKILL.md) | Capy-adapted | Direct | Ask how to set up pstack, pick a skill, or fix a run. Get a prompt and a source link without starting the work. |
| [`$setup-pstack`](skills/setup-pstack/SKILL.md) | Capy-adapted | Direct | Set model and reasoning preferences by role in repo or Captain instructions. Use only routes available in Capy. |
| [`$automate-me`](skills/automate-me/SKILL.md) | Capy-adapted | Direct | Draft or update a personal `-mode` skill from recurring habits in in-scope Capy transcripts and the user's feedback. |
| [`$make-bot-ui`](skills/make-bot-ui/SKILL.md) | Upstream | Reference | Describes a page that wakes a Grok Bot through a server-side webhook, with optional Tailscale hosting. This is not a Capy workflow. |

### Capy-edition starter skills

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$design-principles`](skills/design-principles/SKILL.md) | Capy-edition | Direct | Compare plausible designs before choosing an interface or architecture. Name the invariant and data owner, then test what could change the choice. |
| [`$project-goals`](skills/project-goals/SKILL.md) | Capy-edition | Direct | Set an outcome or metric with an owner and a check. Record observed metric values against the baseline in a Capy Captain. |
| [`$empirical-research`](skills/empirical-research/SKILL.md) | Capy-edition | Direct | Settle a factual uncertainty with a controlled comparison. Save the command and results so a reviewer can rerun it. |

### Investigation, design, and execution

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$architect`](skills/architect/SKILL.md) | Upstream | Mode | Before coding across a boundary, compare two sets of types, signatures, and module boundaries. Pick the one with clear state ownership. |
| [`$arena`](skills/arena/SKILL.md) | Capy-adapted | Mode | Give isolated Capy subagents the same brief. Score their outputs against a rubric, combine the strongest parts, and verify the result. |
| [`$figure-it-out`](skills/figure-it-out/SKILL.md) | Upstream | Mode | Plan and run a large change when no playbook fits. Define a check that can fail, test each hypothesis on the real artifact, and log decisions. |
| [`$how`](skills/how/SKILL.md) | Capy-adapted | Direct | Ask how code works now or where a change belongs. A read-only Capy subagent traces runtime flow and ownership. |
| [`$in-your-own-words`](skills/in-your-own-words/SKILL.md) | Upstream | Direct | Ask the agent to restate your goal and the problem before it acts. |
| [`$recall`](skills/recall/SKILL.md) | Capy-adapted | Direct | Resume work on a topic with a brief checked against recent Capy threads, shared records, and current branch or PR state. |
| [`$show-me-your-work`](skills/show-me-your-work/SKILL.md) | Capy-adapted | Mode | Keep a decision log for work you will review later. Record choices, evidence, and results in one TSV and audit it against the run. |
| [`$swarm`](skills/swarm/SKILL.md) | Capy-adapted | Mode | Split work into independent slices or race workers on the same task. Set the selection rule first and report gaps alongside verified results. |
| [`$teach`](skills/teach/SKILL.md) | Upstream | Direct | Learn how a subsystem works and why it was built that way. Combines `$how` and `$why` into one explanation. |
| [`$why`](skills/why/SKILL.md) | Upstream | Direct | Ask why a design, threshold, or tradeoff exists. Trace the decision through commits and PR discussions, and label inferences. |

### Verification, performance, and review

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$benchmark-checklist`](skills/benchmark-checklist/SKILL.md) | Upstream | Mode | Before reporting a performance number, check what limits it, whether the work ran, and whether the result repeats under comparable conditions. |
| [`$blast-radius`](skills/blast-radius/SKILL.md) | Upstream | Direct | Look past the diff for downstream breakage. Run the real code to test the assumption that makes the change safe. |
| [`$create-formal-verification-skill`](skills/create-formal-verification-skill/SKILL.md) | Upstream | Direct | For a race or invariant that tests rarely reach, choose and run a formal check. Package it as a project skill with its bounds and assumptions. |
| [`$create-verification-skill`](skills/create-verification-skill/SKILL.md) | Capy-adapted | Direct | When a project lacks a scripted user check, create a repo-local skill that launches the app, drives a real feature, and captures evidence. |
| [`$interrogate`](skills/interrogate/SKILL.md) | Capy-adapted | Mode | Have independent Capy reviewers challenge a diff or design. Rerun each finding and report only proven failures without applying fixes. |
| [`$maintain-formal-verification-skill`](skills/maintain-formal-verification-skill/SKILL.md) | Upstream | Direct | After covered code changes, update and rerun its formal checks. Separate a stale model or proof from a product bug. |
| [`$maintain-verification-skill`](skills/maintain-verification-skill/SKILL.md) | Capy-adapted | Direct | Audit a project's verification skill against source and exercise every mapped feature live. Fix the map or scripts and report product regressions separately. |
| [`$statechart`](skills/statechart/SKILL.md) | Upstream | Direct | Check a TLA+ model with TLC or audit a Lean 4 proof. Draw Mermaid charts and show the shortest paths to broken rules or proof gaps. |
| [`$tdd`](skills/tdd/SKILL.md) | Upstream | Mode | When asked for test-first work or when a bug has a cheap local test, show the regression failing before the fix and passing after it. |
| [`$typescript-best-practices`](skills/typescript-best-practices/SKILL.md) | Upstream | Direct | When reading or editing TypeScript, use rules for variant types, boundary parsing, exhaustiveness, and tests that run real code. |

### Writing and cleanup

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$bro`](skills/bro/SKILL.md) | Upstream | Direct | Get the agent's last reply again in plain language without jargon. |
| [`$correct`](skills/correct/SKILL.md) | Upstream | Direct | When agents repeat a repo mistake, prevent it with architecture, types, or a check. Show the check catching a real past mistake. |
| [`$ketchup`](skills/ketchup/SKILL.md) | Upstream | Direct | Get a read-only recap of what's changed in this thread since your last message and what still needs your decision. |
| [`$ketchup-video`](skills/ketchup-video/SKILL.md) | Upstream | Direct | Ask for the same recap as a short, silent, subtitled video made from existing work artifacts. Keep pending decisions in text. |
| [`$no-comments`](skills/no-comments/SKILL.md) | Capy-adapted | Mode | Before review, use a fresh Capy reviewer to audit comments and suppressions. Apply accepted deletions and fix the code that needed the explanation. |
| [`$no-prose`](skills/no-prose/SKILL.md) | Capy-adapted | Direct | Audit agent-facing instructions. Encode rules in code or checks, then test whether the remaining prose changes outcomes in blinded runs. |
| [`$reflect`](skills/reflect/SKILL.md) | Capy-adapted | Direct | After a task, read the active Capy transcript for lasting lessons. Propose edits to existing skills and wait for approval before applying them. |
| [`$reframe`](skills/reframe/SKILL.md) | Upstream | Direct | Find the terms experts use for your problem, verify the sources, and rewrite your description with the terms that change what gets built. |
| [`$sharpen`](skills/sharpen/SKILL.md) | Upstream | Direct | Rewrite a prompt for deeper work without widening scope. Specify source material, methods, and an independent check. |
| [`$technical-writing`](skills/technical-writing/SKILL.md) | Upstream | Mode | Write or review docs, RFCs, PR descriptions, or commit messages. Choose the right document type and use direct, unambiguous sentences. |
| [`$unslop`](skills/unslop/SKILL.md) | Upstream | Mode | Edit prose to remove jargon, filler, and stock phrasing without changing its meaning. |

### All 24 engineering principles

`$poteto-mode` reads the principles that apply. Invoke a `principle-*` skill directly to focus on one rule.

| Skill | Origin | Entry | When to use it |
| --- | --- | --- | --- |
| [`$principle-attack-the-premise`](skills/principle-attack-the-premise/SKILL.md) | Upstream | Mode | When two fixes fail the same check, write down what both assumed and test that assumption before trying again. |
| [`$principle-boundary-discipline`](skills/principle-boundary-discipline/SKILL.md) | Upstream | Mode | Validate external data as it enters the system. Use domain types inside and keep business logic independent of the framework. |
| [`$principle-build-the-lever`](skills/principle-build-the-lever/SKILL.md) | Upstream | Mode | For non-trivial work, build the smallest script or tool that does it or proves it. Leave a reviewer something they can rerun. |
| [`$principle-encode-lessons-in-structure`](skills/principle-encode-lessons-in-structure/SKILL.md) | Upstream | Mode | When a correction repeats, turn it into a check, lint, or metadata rule instead of another instruction. |
| [`$principle-exhaust-the-design-space`](skills/principle-exhaust-the-design-space/SKILL.md) | Upstream | Mode | For a new interaction or design without precedent, compare two or three working prototypes before choosing. |
| [`$principle-experience-first`](skills/principle-experience-first/SKILL.md) | Upstream | Mode | When product scope or implementation choices compete, favor the experience of the person using or maintaining the result. |
| [`$principle-explain-the-number`](skills/principle-explain-the-number/SKILL.md) | Upstream | Mode | Before acting on a measurement, find what limits it, rule out skipped or failed work, and keep the spread and run count. |
| [`$principle-fix-root-causes`](skills/principle-fix-root-causes/SKILL.md) | Upstream | Mode | When debugging, reproduce the failure and fix the first wrong state or decision rather than hiding the symptom. |
| [`$principle-foundational-thinking`](skills/principle-foundational-thinking/SKILL.md) | Upstream | Mode | Choose core types and data structures before writing logic. Put shared types, tests, and CI before the features that depend on them. |
| [`$principle-guard-the-context-window`](skills/principle-guard-the-context-window/SKILL.md) | Upstream | Mode | When long files or tool output fill the context window, bound each read or delegate and keep only findings in the main thread. |
| [`$principle-laziness-protocol`](skills/principle-laziness-protocol/SKILL.md) | Upstream | Mode | When tempted to add a layer, consolidate the decision and make the smallest change that solves the problem. |
| [`$principle-make-operations-idempotent`](skills/principle-make-operations-idempotent/SKILL.md) | Upstream | Mode | For commands that retry or restart, read current state and apply only the difference so partial runs converge on the same result. |
| [`$principle-migrate-callers-then-delete-legacy-apis`](skills/principle-migrate-callers-then-delete-legacy-apis/SKILL.md) | Upstream | Mode | When an old internal API has no external users, move its callers and remove it in the same change. |
| [`$principle-minimize-reader-load`](skills/principle-minimize-reader-load/SKILL.md) | Upstream | Mode | When code is hard to trace, remove pass-through layers and narrow the scope of mutable state. |
| [`$principle-model-the-domain`](skills/principle-model-the-domain/SKILL.md) | Upstream | Mode | When branches or state flags multiply, use a data structure that expresses valid states or access patterns directly. |
| [`$principle-never-block-on-the-human`](skills/principle-never-block-on-the-human/SKILL.md) | Upstream | Mode | Proceed on reversible choices within scope and let the user review the result. Still stop for irreversible actions. |
| [`$principle-outcome-oriented-execution`](skills/principle-outcome-oriented-execution/SKILL.md) | Upstream | Mode | In a phased rewrite, build toward the verified end state and avoid compatibility code for planned, reversible intermediate states. |
| [`$principle-prove-it-works`](skills/principle-prove-it-works/SKILL.md) | Upstream | Mode | Before declaring work done, run the feature, inspect the result, or read the actual artifact. A build or self-report is not proof of behavior. |
| [`$principle-redesign-from-first-principles`](skills/principle-redesign-from-first-principles/SKILL.md) | Upstream | Mode | When a requirement changes, ask how you would design for it from the start. Carry that answer through code, docs, and examples. |
| [`$principle-separate-before-serializing-shared-state`](skills/principle-separate-before-serializing-shared-state/SKILL.md) | Upstream | Mode | Give concurrent writers separate files, branches, or keys. Serialize writes only when one shared target is necessary. |
| [`$principle-sequence-verifiable-units`](skills/principle-sequence-verifiable-units/SKILL.md) | Upstream | Mode | Split a migration or sweep into small changes. Check each one before starting the next and order delivery so the evidence is clear. |
| [`$principle-subtract-before-you-add`](skills/principle-subtract-before-you-add/SKILL.md) | Upstream | Mode | Before extending or rewriting code, remove dead paths and redundant checks so the new work starts from a smaller base. |
| [`$principle-test-behavior-not-implementation`](skills/principle-test-behavior-not-implementation/SKILL.md) | Upstream | Mode | Assert what callers observe so tests catch broken behavior and still pass when only internals change. |
| [`$principle-type-system-discipline`](skills/principle-type-system-discipline/SKILL.md) | Upstream | Mode | Design types that reject invalid states, distinguish values with different meanings, and handle every variant. |

## Verify locally

Activate a Python environment with the [validator dependency](scripts/requirements.txt) (`python3 -m pip install -r scripts/requirements.txt`). Run with Node 24 or later; there is no npm install.

```sh
python3 scripts/check-capy-compat.py
node scripts/test-hooks.mjs
```

The package check also requires a catalog link for every skill. These checks exercise the package and hooks locally, not the Capy installation UI or its managed runtime. The [hook notes](plugins/capy-hooks/README.md) describe the live smoke test and its limits. GitHub plugin updates use **Sync** on the plugin page.
