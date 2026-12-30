#!/usr/bin/env bash
set -euo pipefail
export LC_ALL=C

die() { printf '%s\n' "$*" >&2; exit 1; }
cd "$(dirname "$0")/.."
branch=$(git symbolic-ref --quiet --short HEAD) || die "Check out main or a sync topic branch."
mode=${1:-}
[[ $# -le 1 ]] || die "Usage: $0 [--pr | --finish]"
case "$mode" in
  "") [[ $branch == main ]] || die "Default sync runs on local main; use --pr on a topic branch." ;;
  --pr)
    [[ $branch != main && $branch != master && $branch != upstream ]] || die "--pr requires a topic branch."
    base=$(git rev-parse --verify refs/remotes/origin/main 2>/dev/null ||
      git rev-parse --verify refs/heads/main) || die "Fetch origin/main or create local main first."
    git merge-base --is-ancestor "$base" HEAD || die "Start the topic from current main." ;;
  --finish) [[ $branch != upstream && $branch != master ]] || die "Finish on main or the sync topic." ;;
  *) die "Usage: $0 [--pr | --finish]" ;;
esac

snapshot_info() {
  sha=$(git show -s --format='%(trailers:key=Upstream-Commit,valueonly)' "$1")
  [[ $sha =~ ^[0-9a-f]{40}$ ]] || die "Mirror snapshot lacks an upstream commit trailer."
  version=$(git show "$1:plugin.json" | python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])')
  [[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+([-+][a-zA-Z0-9.+-]+)?$ ]] || die "Unexpected upstream version."
  tree=$(git rev-parse "$1^{tree}")
}

finish() {
  local pending
  pending=$(git rev-parse --verify MERGE_HEAD) || die "No sync merge to finish."
  [[ $pending == "$(git rev-parse refs/heads/upstream)" ]] || die "The pending merge is not the upstream tip."
  [[ -z $(git diff --name-only --diff-filter=U) ]] || die "Resolve and stage all conflicts, then use --finish."
  snapshot_info "$pending"
  python3 - "$version" <<'PY'
import json, sys
from pathlib import Path
p = Path("plugin.json")
manifest = json.loads(p.read_text())
if manifest.get("version") != sys.argv[1]:
    manifest["version"] = sys.argv[1]
    p.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n")
PY
  if ! grep -Fq "\`$sha\`" SYNC-LOG.md; then
    printf '| %s | `%s` | `%s` | `%s` |\n' "$(date -u +%F)" "$sha" "$version" "$tree" >> SYNC-LOG.md
  fi
  git add -- plugin.json SYNC-LOG.md
  python3 scripts/check-capy-compat.py
  node scripts/test-hooks.mjs
  git diff --cached --check
  git diff --exit-code
  git commit -m "Merge upstream pstack $version" -m "Upstream-Commit: $sha"
}

if [[ $mode == --finish ]]; then
  finish
  exit
fi

[[ -z $(git status --porcelain) ]] || die "Sync requires a clean tree; finish or abort a pending merge first."
[[ ! -f $(git rev-parse --git-path MERGE_HEAD) ]] || die "Finish or abort the pending merge first."
python3 -c 'import yaml' 2>/dev/null || die "Install scripts/requirements.txt in the active Python environment."
upstream=$(git rev-parse --verify refs/heads/upstream) || die "Create local upstream from the mirror's upstream branch."
snapshot_info "$upstream"
previous_tree=$tree
if git merge-base --is-ancestor "$upstream" HEAD && ! tail -n 1 SYNC-LOG.md | grep -Fq "\`$sha\`"; then
  die "Local upstream is behind the last sync in SYNC-LOG.md; fetch and fast-forward the mirror ref first."
fi

scratch=$(mktemp -d "$(git rev-parse --absolute-git-dir)/pstack-sync.XXXXXXXX")
trap 'rm -rf -- "$scratch"' EXIT
mkdir "$scratch/home" "$scratch/tmp"
public_git() {
  env -i PATH="$PATH" HOME="$scratch/home" TMPDIR="$scratch/tmp" GIT_CONFIG_GLOBAL=/dev/null \
    GIT_CONFIG_NOSYSTEM=1 GIT_TERMINAL_PROMPT=0 git -c credential.helper= "$@"
}
public_git clone --no-checkout --filter=blob:none --depth=1 --single-branch --branch main \
  https://github.com/cursor/plugins.git "$scratch/source"
public_git -C "$scratch/source" sparse-checkout set --no-cone '/pstack/'
public_git -C "$scratch/source" checkout main
source_sha=$(public_git -C "$scratch/source" rev-parse HEAD)
source_tree=$(public_git -C "$scratch/source" rev-parse HEAD:pstack)

if [[ $source_tree != "$previous_tree" ]]; then
  version=$(public_git -C "$scratch/source" show HEAD:pstack/plugin.json |
    python3 -c 'import json,sys; print(json.load(sys.stdin)["version"])')
  printf '%s\n' "$source_tree" |
    GIT_NO_LAZY_FETCH=1 git -C "$scratch/source" pack-objects --revs --stdout |
    git unpack-objects
  next=$(printf 'Mirror cursor/plugins/pstack v%s\n\nUpstream-Commit: %s\n' "$version" "$source_sha" |
    git commit-tree "$source_tree" -p "$upstream")
  git diff --quiet "$upstream" "$next" -- LICENSE || die "Upstream LICENSE changed; review before importing."
  git update-ref refs/heads/upstream "$next" "$upstream"
  upstream=$next
fi

if git merge-base --is-ancestor "$upstream" HEAD; then
  printf 'No pstack tree change at %s (%s).\n' "$source_sha" "$source_tree"
  python3 scripts/check-capy-compat.py
  node scripts/test-hooks.mjs
  exit
fi

if ! git merge --no-ff --no-commit "$upstream"; then
  git rev-parse --verify --quiet MERGE_HEAD >/dev/null || die "Git did not start a merge."
  if git ls-files -u -- plugin.json | grep . >/dev/null; then
    git checkout --ours -- plugin.json
    git add -- plugin.json
  fi
  if git ls-files -u -- .cursor-plugin/plugin.json | grep . >/dev/null; then
    git rm -f -- .cursor-plugin/plugin.json
  fi
fi
finish
