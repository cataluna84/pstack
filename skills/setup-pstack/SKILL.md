---
name: setup-pstack
description: Use to configure pstack model choices and reasoning effort by role in Capy.
---

# Setup pstack

1. Read the [Capy adapter](../../docs/harness/capy.md). Inventory the actual model IDs, supported efforts, and routes from the available model list. Do not translate Grok Build model slugs or write keys.
2. Read the nearest applicable standing rules. Keep existing role choices that still work. Use parent inheritance for ordinary work on a suitable connected route; prefer a connected plan or BYOK when choosing a replacement. Name the eligible panel seats and their vendors. If a choice would spend credits or change an approved budget, raise that specific decision before launching.
3. Suggest a role map only where there is a real preference to persist: code (`feature, refactoring`, `bug-fix`, `perf-issue`, `hillclimb`), `judgment and prose`, `swarm workers`, `arena runners`, `arena cross-judge pool`, and `interrogate reviewers`. Record confirmed model IDs, reasoning effort where supported, or `inherit parent`. The judge is independent of the parent vendor. If no eligible seat exists, omit it and report the gap.
4. Confirm the target scope before editing standing instructions. Use a short `pstack model routing` section in repository `AGENTS.md` for repo-wide choices, or in Captain Drive `AGENTS.md` for Captain-only choices and `CREW.md` for crew behavior. Replace that section on reruns, leaving other rules untouched. Tell the operator the path and scope. These are instructions read by agents, not platform model settings.
5. If the project has no way to prove behavior from the user's point of view, offer `$create-verification-skill`. For a property tests don't cover, offer `$create-formal-verification-skill`. Do not create either unasked.
