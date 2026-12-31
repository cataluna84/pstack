#!/usr/bin/env python3
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

try:
    import yaml
except ImportError:
    sys.exit("Install the YAML parser first: python3 -m pip install -r scripts/requirements.txt")

ROOT = Path(__file__).resolve().parent.parent
HOOKS = ROOT / "plugins/capy-hooks"
SCHEMA = "https://agent-plugins.org/schemas/1.1.0/plugin.schema.json"
LICENSE_SHA256 = "bc957ca6bee02792566a1a028d105e02e247c6e77cf057061674273da77b200e"
DISCLOSURE = "Disclosure: I'm a Capy Ambassador and get Capy Max free."
STARTERS = ("design-principles", "project-goals", "empirical-research")
STRING_FIELDS = {
    "$schema", "name", "version", "displayName", "description", "homepage",
    "repository", "license", "privacyPolicyUrl", "termsOfServiceUrl",
}


def unique_dict(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate key {key!r}")
        result[key] = value
    return result


class SkillLoader(yaml.SafeLoader):
    def construct_mapping(self, node, deep=False):
        self.flatten_mapping(node)
        return unique_dict(self.construct_pairs(node, deep=deep))


def require(condition, message):
    if not condition:
        raise ValueError(message)


def git(*args):
    return subprocess.run(["git", "-C", str(ROOT), *args], check=False,
                          stdout=subprocess.PIPE, stderr=subprocess.PIPE)


def validate_manifest(folder, name, display_name, hook):
    candidates = ("plugin.json", ".claude-plugin/plugin.json", ".codex-plugin/plugin.json",
                  ".grok-plugin/plugin.json", ".cursor-plugin/plugin.json")
    require([entry for entry in candidates if (folder / entry).exists()] == ["plugin.json"],
            f"{name}: expected one unambiguous root plugin.json")
    data = json.loads((folder / "plugin.json").read_text(), object_pairs_hook=unique_dict)
    require(isinstance(data, dict) and set(data) <= STRING_FIELDS | {"author", "keywords", "extensions"},
            f"{name}: unexpected Agent Plugins v1.1 manifest field")
    require(all(isinstance(data[field], str) for field in STRING_FIELDS & data.keys()),
            f"{name}: manifest string field has the wrong type")
    require(data.get("$schema") == SCHEMA and data.get("name") == name, f"{name}: wrong schema or name")
    require(bool(re.fullmatch(r"\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.+-]+)?", data.get("version", ""))),
            f"{name}: expected an explicit release version")
    require(bool(data.get("description", "").strip()) and data.get("license") == "MIT",
            f"{name}: missing description or MIT license metadata")
    author = data.get("author", {})
    require(isinstance(author, dict) and set(author) <= {"name", "email", "url"}
            and all(isinstance(v, str) for v in author.values()), f"{name}: invalid author")
    names = data.get("keywords", [])
    require(isinstance(names, list) and all(isinstance(s, str) for s in names), f"{name}: invalid keywords")
    capy = {"displayName": display_name, **({"hooks": hook} if hook else {})}
    require(data.get("extensions") == {"ai.capy": capy}, f"{name}: incorrect Capy extension")
    require(not any((folder / path).exists() for path in ("mcp.json", ".mcp.json")),
            f"{name}: unexpected MCP manifest")
    if hook:
        require((folder / hook).is_file() and not (folder / "skills").exists(),
                f"{name}: expected a hooks-only plugin with a local entry")
    return data["version"]


def validate_skills():
    skills = sorted((ROOT / "skills").iterdir())
    require(bool(skills), "the skills folder is empty")
    for folder in skills:
        name = folder.name
        require(folder.is_dir() and not folder.is_symlink() and re.fullmatch(r"[a-z0-9-]{1,64}", name),
                f"invalid skill directory: {name}")
        path = folder / "SKILL.md"
        text = path.read_text(encoding="utf-8")
        frontmatter = re.match(r"\A---[ \t]*\n(.*?)\n---[ \t]*(?:\n|$)", text, re.DOTALL)
        require(frontmatter, f"{name}: missing YAML frontmatter")
        data = yaml.load(frontmatter[1], Loader=SkillLoader)
        require(isinstance(data, dict) and data.get("name") == name, f"{name}: invalid skill name")
        description = data.get("description")
        require(isinstance(description, str) and bool(description.strip()) and len(description) <= 1024,
                f"{name}: expected a nonempty description of at most 1,024 characters")
        if name in STARTERS:
            require(path.stat().st_size < 2048 and "Capy-edition addition" in text, f"{name}: starter label/size")
    require(set(STARTERS) <= {folder.name for folder in skills}, "missing a Capy starter skill")
    for path in (ROOT / "skills").rglob("*.md"):
        require("~/.cursor/rules" not in path.read_text(encoding="utf-8"), f"stale Grok Build rules path: {path}")
    require((ROOT / "skills/no-comments/references/comment-sicko.md").read_bytes()
            == (ROOT / "agents/comment-sicko.md").read_bytes(), "Comment Sicko reference differs from upstream")
    return {folder.name for folder in skills}


def package_inventory():
    listing = git("ls-files", "-z", "--cached", "--others", "--exclude-standard") if (ROOT / ".git").exists() else None
    if listing is not None:
        require(listing.returncode == 0, "cannot list package files with Git")
        files = {ROOT / p.decode() for p in listing.stdout.split(b"\0") if p}
    else:
        files = {p for p in ROOT.rglob("*") if not p.is_dir() or p.is_symlink()}
    size = 0
    for path in files:
        require(path.is_file() and not path.is_symlink(), f"not a regular package file: {path.relative_to(ROOT)}")
        size += path.stat().st_size
    require(0 < len(files) < 2000 and size < 20 * 1024**2,
            f"package too large: {len(files)} files, {size} bytes")
    return len(files), size


def main():
    version = validate_manifest(ROOT, "pstack", "pstack for Capy", None)
    hooks_version = validate_manifest(HOOKS, "pstack-capy-hooks", "pstack Shift-Left Hooks", "./hooks.ts")
    skills = validate_skills()
    count, size = package_inventory()
    license_bytes = (ROOT / "LICENSE").read_bytes()
    require(hashlib.sha256(license_bytes).hexdigest() == LICENSE_SHA256
            and (HOOKS / "LICENSE").read_bytes() == license_bytes, "MIT LICENSE differs from the upstream baseline")
    if (ROOT / ".git").exists() and git("show-ref", "--verify", "--quiet", "refs/heads/upstream").returncode == 0:
        upstream = git("show", "upstream:LICENSE")
        require(upstream.returncode == 0 and upstream.stdout == license_bytes, "MIT LICENSE differs from upstream branch")
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    require(readme.splitlines().count(DISCLOSURE) == 1, "README must include the exact Ambassador disclosure once")
    catalog = re.sub(r"<!--.*?-->|^(`{3,}|~{3,})[^\n]*\n.*?^\1[ \t]*$", "", readme, flags=re.MULTILINE | re.DOTALL)
    linked_skills = set(re.findall(r"^\|[ \t]*\[`[$]([a-z0-9-]+)`\]\(skills/\1/SKILL\.md\)[ \t]*\|",
                                 catalog, re.MULTILINE))
    missing, stale = skills - linked_skills, linked_skills - skills
    require(not missing, "README skill catalog is missing links for: " + ", ".join(sorted(missing)))
    require(not stale, "README skill catalog links to unknown skills: " + ", ".join(sorted(stale)))
    for name, limit in (("AGENTS.md", 4000), ("CREW.md", 2500)):
        require((ROOT / "templates/captain" / name).stat().st_size <= limit, f"{name}: Captain template too large")
    print(f"PASS manifests: pstack {version} (skills only), pstack-capy-hooks {hooks_version}")
    print(f"PASS skills: {len(skills)} valid; all linked in README; no stale Grok Build model-rule paths")
    print(f"PASS package: {count} files, {size:,} bytes (<2,000 files, <20 MiB)")
    print("PASS: upstream MIT LICENSE, Ambassador disclosure, and Captain template budgets")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, TypeError, yaml.YAMLError, RecursionError) as error:
        sys.exit(f"FAIL: {error}")
