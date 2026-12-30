# Run pstack with a Capy Captain

1. Once the mirror is published, [add pstack for Capy](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack) from GitHub. Scope it to the cloud project you intend to use. Open a new cloud thread and confirm `$poteto-mode` appears in the skill picker.
2. Optionally [add the Shift-Left hooks](https://capy.ai/settings/mcp?github=https://github.com/cataluna84/pstack/tree/main/plugins/capy-hooks). Read the hook code and choose **Only me** on the test project first. On a paired device, approval is per plugin version in **Settings → Devices**. A safe cloud smoke test is `git push --dry-run --force` against a disposable local bare repository: expect the pstack block, with no published refs either way. GitHub plugins update via **Sync** on their plugin pages; hook updates may require review.
3. Create a [Captain](https://docs.capy.ai/captains) in the project. Under **Captain settings → Instructions**, copy the contents of [AGENTS.md](AGENTS.md) into the Captain's rules and [CREW.md](CREW.md) into its crew rules. These templates do nothing merely by being in the mirror.
4. Set model, machine, and budget limits. Put a real target in `/goal`: for example, “Lower p95 CLI startup from the measured baseline to 150 ms on the fixed fixture, without a test regression.” Give it a command and a recorded baseline. Ask the Captain to research the first experiment, then have it assign implementation and independent verification.
5. Use GitHub branch protection or rulesets for `main` and `master`, require the repository's checks and reviews, and keep the Lander on the authorized PR merge path. Captain roles and local hooks don't create separate GitHub identities or grant permissions.
6. For recurring public mirror maintenance, add the [sync prompt](../automations/sync-pstack.md) under **Captain settings → Automations** after the repository and both branches exist. Keep publishing and merging subject to the owner's authorization.

Start with: “Use `$poteto-mode`. Figure out what sets CLI startup time on the checked-in fixture. Stop when there is one measured bottleneck with a reproducible command, not a patch.”

See [the Capy adapter](../../docs/harness/capy.md) for tool and workflow mappings.
