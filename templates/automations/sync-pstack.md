# Weekly pstack sync

Setup: use the published mirror project, start a new run weekly (for example `0 9 * * 1` in `Asia/Kolkata`), and report to the Captain. Enable only after both `main` and `upstream` exist and the owner authorizes opening sync PRs. Install Python requirements and Node 24+ in the project setup. No credential is needed to fetch the public upstream.

## Automation prompt

Sync only `cursor/plugins/pstack` into the `cataluna84/pstack` mirror. Fetch the mirror's `main` and `upstream` refs from `origin`. If an open sync PR already owns an update, report its link and stop. Set local `upstream` from `origin/upstream` (fast-forward only); start a topic from current `origin/main`. Never merge on GitHub or push directly to `main`, `master`, or `upstream`.

Run `bash scripts/sync-upstream.sh --pr`. If the subtree did not change, report the public commit checked and stop. For a conflict, read the upstream diff and `MIRROR.md`; preserve the exact license and keep the Capy-only root manifest model. Resolve intended adaptations, document them in `MIRROR.md`, and run `bash scripts/sync-upstream.sh --finish`. Stop and report any unresolved change, unsafe upstream content, or failed check. Do not run unrelated upstream scripts.

Run `python3 scripts/check-capy-compat.py`, `node scripts/test-hooks.mjs`, and `git diff --check origin/main...HEAD` on the topic. Compare the imported tree ID with the public pstack subtree ID; report commit, version, tree ID, adaptation changes, and exact check results. If all checks pass, use `tools.pr.create` to open a PR against `main`. Preserve the snapshot/merge ancestry, never squash or rebase the sync PR. Report the upstream snapshot commit ID so the Lander can advance the public `upstream` ref by fast-forward after authorized landing, if separately authorized. If the repository requires linear history or does not support merge commits, report the policy conflict instead of opening the PR.
