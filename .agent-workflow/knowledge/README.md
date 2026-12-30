# Shared project memory

Use one file per reusable discovery under patterns, lessons-learned or known-issues. Search before adding one. A confirmed decision belongs in project/decisions.md or a linked decision record. Do not duplicate teaching reports. Link to existing evidence.

For each substantive task, automatically capture confirmed corrections, reusable solutions and recurring failure causes. Include the scope, reason, observed behavior, preferred action, evidence link, review date and status. Keep unresolved claims provisional. Mark a superseded entry and link its replacement instead of silently turning an exception into policy. Never copy credentials, chat transcripts or private identity details. Keep individual preferences local unless agreed by the team.

Use `node scripts/workflow/index.mjs knowledge playback navigation` to find relevant material. Check current code and scope before reuse. Knowledge becomes available to other developers after an authorized code push and their next sync. This is retrieval of written evidence, not model training.

## Retrieval and updates

Start with a few topic or component words. The default returns up to five matching paths and headings. Add `--all` to widen the search. The word index in the private Git directory refreshes on file additions, edits, deletions and moves. It is disposable and never published. Read the relevant sections, expanding past the first matches when needed. Start with at most three recent relevant decisions and the current developer's handover. Always check the actual course registration and source for behavior.

Update an existing entry for a repeated fix. Record a new one only for a reusable discovery with reason, scope and evidence. Skip cosmetic edits and temporary troubleshooting. Preserve confirmed decisions, prior evidence and superseded records. Never expire project knowledge during artifact cleanup.
