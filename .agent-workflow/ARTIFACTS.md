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
