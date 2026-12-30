# pstack for Capy

Lauren Tan’s pstack, adapted for Capy. Start with a goal and a check. Delegate one well-scoped job at a time. Verify the artifact before you call it done.

Disclosure: I'm a Capy Ambassador and get Capy Max free.

## Install on Capy

| Plugin | Install after publication | What it adds |
| --- | --- | --- |
| **pstack for Capy** | [Add skills](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack) | Skills only. Eligible for Marketplace submission; not a listing or endorsement. |
| **pstack Shift-Left Hooks** | [Add optional hooks](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack/tree/main/plugins/capy-hooks) | Guards destructive Git calls, retains worktree state during compaction, and nudges verification. Not a Marketplace plugin. |

If the install link does not prefill, use **Settings → MCP & plugins → Add your own → GitHub repository** and paste the repository URL or the hooks folder's `/tree/main/plugins/capy-hooks` URL. Start with **Only me** on a test project for hooks; review the code before adding it. After installing the skills, start a cloud thread and try:

> $poteto-mode Find what makes the CLI slow on the checked-in fixture. Stop at one measured bottleneck and a command I can rerun.

[Capy adapter](docs/harness/capy.md) · [Captain quickstart](templates/captain/CAPY.md) · [Mirror policy](MIRROR.md) · [Sync log](SYNC-LOG.md)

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
- `main` adds the Capy harness adapter, three starter skills (`design-principles`, `project-goals`, `empirical-research`), the standalone hooks, the Captain and Automation templates, and mirror checks. It adapts Cursor-specific calls where Capy uses a different primitive. See [MIRROR.md](MIRROR.md) for the split.

## Verify locally

Activate a Python environment with the [validator dependency](scripts/requirements.txt) (`python3 -m pip install -r scripts/requirements.txt`). Run with Node 24 or later; there is no npm install.

```sh
python3 scripts/check-capy-compat.py
node scripts/test-hooks.mjs
```

These checks exercise the package and hooks locally, not the Capy installation UI or its managed runtime. The [hook notes](plugins/capy-hooks/README.md) describe the live smoke test and its limits. GitHub plugin updates use **Sync** on the plugin page.
