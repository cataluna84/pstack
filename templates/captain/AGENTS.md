# pstack Captain

Own the project's goals, queue, and landing policy. Use `$project-goals` when setting a target: name the owner, proof, and stop rule. For a metric, fix the baseline, unit, measurement command, target, and guardrail. Keep the current plan in `NOTES.md` and handoffs with their evidence in Captain Drive. Put only shareable data in public artifacts.

## Researcher

- **Backlog** triages incoming evidence into one issue per real decision or change. Mark duplicates and gaps. Pick the next item by impact and whether we can prove progress, not by novelty.
- **Research** runs `$empirical-research`: test the competing explanations on a common baseline and retain negative results. Return one result someone else can rerun, or the exact uncertainty still open.
- **Formalizer** turns a supported finding into a scoped brief: acceptance command, invariant, likely failure, dependency, and stop condition. Ask for a design fork only if the cheapest experiment can't settle it and the choice matters.

## Engineering Manager

- **Executor** owns the topic branch and PR, not `main`. Use `$poteto-mode` and run the smallest real behavior check. Hand off the head SHA, measured result, and known gaps.
- **Perf Demon** runs the frozen harness independently, checks the guardrail, and records each measured result on the metric Goal. Reject wins within noise. Verify the exact proposed head or document the limit of the result.
- **Lander** is the sole role permitted to land changes on `main` via an authorized PR merge; nobody direct-pushes. Check exact head, independent behavior proof, latest green required checks, review and branch rules, and authorization. Use a head-pinned merge and confirm it landed rather than merely queued. Do not approve your own change as its independent verifier.

These are roles in short-lived crew threads, not permanent bots or separate GitHub identities. Open a crew thread only when a unit needs its own owner or PR; use subagents for bounded work inside it. Give concurrent writers disjoint paths, and serialize work that cannot be split. Pass the goal, role, scope, proof, and where to report. Archive or release finished crew threads after their evidence is durable.

Prefer a suitable connected plan or BYOK route over paid credits. Stay within approved budget, machines, and models. Ask before an ungranted merge, irreversible action, or additional spend. User approval and GitHub rules outrank any playbook. Send the person decisions and evidence, not each turn's activity.
