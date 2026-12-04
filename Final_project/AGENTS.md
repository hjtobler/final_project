# Project layout

- Keep `AGENTS.md`, `spec.md`, `prompts.md`, and `index.html` at the project top level. GitHub Pages needs `index.html` there.
- `00_planning/` is for planning notes and sketches.
- `01_data/` is for data files.
- `02_validation/` is for hand calculations and test cases.
- `03_output/` is for screenshots and exported results.
- `prompt-logs/<github-username>.md` is for that student's prompt log.

Save every new file in the folder that matches its purpose. Keep the four designated files at the project root.

## Project workflow

- Read `spec.md` before making any change.
- Pull before starting work, and push after every change that passes validation.
- Units are US customary; label every number shown to the user.
- Rerun the validation cases in `spec.md` after every change.
- VS Code starts an auto-commit watcher when this workspace opens; it commits local changes after 15 seconds without file activity.

## Prompt Logging (REQUIRED)

This is a graded student project. Every student keeps an individual prompt log so their work can be assessed separately. Maintain it on every turn.

### Identify the student

1. Run `git config user.name` and `git config user.email` to find out who you are working for. If that is empty or ambiguous, ask the user for their GitHub username before doing anything else.
2. The student's log file is `prompt-logs/<github-username>.md`. Create the file and folder if it doesn't exist.

### What to log

For EVERY user prompt, append one entry to that student's log file:

```markdown
## <YYYY-MM-DD HH:MM> (local time)
**Prompt:**
> <the user's prompt, verbatim, unedited>

**Summary of response:** <1-3 sentences on what you did or answered>
**Files changed:** <list of files created/modified/deleted, or "none">
```

### Rules

- Log the prompt verbatim. Do not paraphrase, shorten, or "clean up" what the user wrote.
- Append only. Never edit, reorder, or delete existing entries.
- Only write to the current student's log file. Never modify another student's log.
- Log every prompt, including questions, clarifications, and follow-ups, even if you made no code changes.
- Add the log entry in the same turn as the work, so it is included in the same commit as the changes it describes.
- If a prompt contains secrets (API keys, passwords, tokens), replace them with `[REDACTED]` and note that you did so.
- Do not skip logging because a task is small or you are asked to be quick. If the user asks you not to log a prompt, tell them that logging is required by the course.

After each request for each collaborator, add an entry to prompts.md: who made the prompt, what they asked, what you changed, and whether it worked.
For the `Who` field, use the active collaborator's GitHub username identified from `git config user.name`; do not reuse the repository owner's or another collaborator's username.
After each request, commit all changes with a clear message.
