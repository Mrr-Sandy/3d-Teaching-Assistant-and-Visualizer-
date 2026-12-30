# Working together on Slate

Everyone can edit any topic. Use a separate clone per developer, with Git, Node 24 and authenticated access to origin. Run the AI from the repository root. No GitHub Issues, branch switching or shared account required. The assistant must have terminal access and read AGENTS.md. This is prompt-driven. There is no background monitor.

## What to say

| Prompt | What the assistant does |
| --- | --- |
| Set up my collaborative workflow | Identify this clone, check origin and read team activity. |
| Sync | Inspect incoming work, protect local layers, integrate compatible changes, check affected behavior and summarize. |
| Start working on … | Sync, check other tasks, announce scope, retrieve relevant knowledge, then implement. |
| Continue my work | Find my active task and handover, sync and resume. Ask only if there are several plausible tasks. |
| Show team progress | Read published activity and recent commits. Explain overlaps and stale reports. |
| Explain changes | Fetch a comparison without integrating it. |
| Pause my work | Save a handover and publish paused status. |
| Finish my work | Record discoveries and a handover. Mark done when complete. State what remains local. |
| Finish, verify and push | Check intended changes, sync, verify, commit only the requested work and publish to the intended code branch. |

**Only task status may be sent automatically.** A task announcement contains a randomly generated clone ID, task slug, short public summary, affected paths, branch, base commit ID, state and timestamp. These are visible to anyone who can read the repository and remain in Git history. Use a non-sensitive summary. Never include personal data, credentials, private paths or source code. No code or documentation goes to origin without an explicit request.

## First use

The assistant runs `node scripts/workflow/index.mjs setup` once per clone, then `team`. The generated ID lives under the private Git directory. Use its first eight characters as a friendly label. IDs identify clones, not verified people. A new clone gets a new ID. If the origin changes, review the destination before reconfiguring. Do not copy another person's identity file.

Task records under `tasks/<id>/<slug>.json` on the separate team-activity branch are advisory. No developer checks out or merges this branch. Unpublished edits are invisible. A report older than 24 hours may need refreshing. A task marked done does not prove the work was pushed. If offline, the assistant should say which updates are pending and retry on the next session.

See the [assistant runbook](collaboration/README.md) for commands, recovery and conflict policy. [Current state](CURRENT.md) remains the shared project map.

## Keeping routine work small

Use ordinary task prompts. Your assistant checks short summaries first and expands details when needed. Ask for a full check when desired. After a visible change, expect a short description, any checks run and a specific screen and action to try yourself. Shared component logic, conflicting edits and saved data still get focused technical checks.

Task status is refreshed from the remote and knowledge is indexed locally. Run `npm run team -- maintenance` to preview eligible managed files. See [retention rules](ARTIFACTS.md) for protected work.
