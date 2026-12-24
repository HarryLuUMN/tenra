# Tenra development rules

Work in this Tenra checkout. Check the current branch and working tree before editing. Preserve unrelated changes.

## Git checkpoints

- After every code modification, stage the relevant files with `git add`, write a concise `git commit`, and immediately `git push` to the current branch on origin. Set the upstream on the first push of a new branch.
- Give each distinct feature, fix, optimization, significant documentation update, and benchmark milestone its own commit. Push each checkpoint before starting the next change so the reviewing agent can follow progress on GitHub.
- Run relevant checks and record the outcome, including failures or skipped checks, in the commit body or linked tracked evidence. For performance claims, identify the baseline, tested revision, workload, and raw results.
- Verify that the remote branch contains the commit. Report the branch and commit link. If a push fails, preserve the local commit and report the sync issue.
- Preserve published checkpoints when merging. Do not squash, rewrite published history, or force-push unless the user explicitly requests it.

## Features and documentation

- Avoid unnecessary code comments.
- Include a runnable Jupyter notebook example for each major new feature.
- Document each new feature's purpose, usage, and current status.
