# Temporary verification files

Only run lesson checks when explicitly requested. Use a separate run directory per task. From the repository root in PowerShell, create the folders with the following command.

```powershell
$run = Join-Path '.agent-workflow/artifacts' (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
foreach ($kind in 'screenshots','compilation','reports','logs') {
    New-Item -ItemType Directory -Path (Join-Path $run $kind) -ErrorAction Stop | Out-Null
}
```

- Put screenshots in `screenshots/` and temporary C sources, expected output and executables in `compilation/`.
- The default Playwright output is `.agent-workflow/artifacts/playwright/reports/`. Playwright clears that folder before each run. For a separate run, direct results to `reports/` with `npm run test:browser -- --output "$run/reports"` when browser verification is requested. Put captured command output in `logs/`. Leave production build paths and the project's reusable tests intact.
- Summarize requested checks in [verification history](history/verification.md) with the date, topic, revision or working tree, scope, result and limits. Distinguish emulation from physical use. Omit credentials and private session data.
- Keep requested deliverables and unresolved failure evidence available. Clean up only disposable files created by the current task when authorized. Never sweep the whole artifacts directory. Recovery archives and other runs may belong to the user.

Git ignores the artifacts directory. No temporary files belong in teaching notes, .local or the workflow root.

## Managed retention

Use the team CLI for new disposable outputs. Each session remains inside the ignored timestamped artifact area. The separate private registry lives under the Git directory. Keep deliverables, final evidence worth retaining, user files and recovery material outside managed folders. Never register old folders, copied user inputs, source backups, recoverable working clones or mixed content. Keep the permanent verification summary.

1. Run `node scripts/workflow/index.mjs artifact open logs` or select reports, screenshots, script or build. Write only generated outputs into the returned folder. Use the same ID until the producing process finishes. A run left open stays protected.
2. After success, run `node scripts/workflow/index.mjs artifact success <id> output.log` with the exact list of generated paths relative to that folder. Include every generated file and no other content. Do not use a wildcard to claim files. If unexpected files appear, leave the folder protected. Disposable builds and scripts expire immediately. Successful logs expire after 24 hours. Screenshots and reports expire after 48 hours.
3. On failure, use `artifact failure <id>`. Evidence is protected until the issue is confirmed resolved. Only then use `artifact resolved <id> <files...>` for the original files. Those expire after three days.
4. The CLI checks expiry at most once per 24 hours on active or done updates. No background service. The maintenance command only previews counts. Changed content, additional files, symlinks, junctions, hard links, protected names and unregistered runs are skipped. Successful workflow tests remove only their own fresh temporary test clones. Failed scenarios retain their evidence. Keep the original working repositories, local snapshots and Git history.
