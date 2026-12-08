# Prompts

## 2026-12-01 14:16
- **Who:** hjtobler
- **What they asked:** Add the two requested collaboration logging and commit rules to the top-level `AGENTS.md`, then commit without building anything else.
- **What changed:** Added both rules to `AGENTS.md` and recorded this request in the student's prompt log.
- **Worked:** Yes; committed as `1b18c4a`.

## 2026-12-01 14:20
- **Who:** hjtobler
- **What they asked:** Ensure changes are pushed after they are committed so collaborators have the latest version.
- **What changed:** Confirmed the previous project commits were already pushed; recorded this follow-up in the student's prompt log.
- **Worked:** Yes; this follow-up will be committed and pushed.

## 2026-12-01 14:33
- **Who:** hjtobler
- **What they asked:** Do I have an auto commit set up?
- **What changed:** Checked Git configuration and hooks; no automatic commit mechanism is configured.
- **Worked:** Yes; confirmed that commits must currently be made manually.

## 2026-12-01 14:35
- **Who:** hjtobler
- **What they asked:** Set up automatic commits so I don't have to press commit after changes.
- **What changed:** Added a VS Code folder-open task and a watcher that commits workspace changes after 15 seconds without file activity.
- **Worked:** Yes; validated the task configuration, watcher syntax, and automatic commit behavior in a temporary Git repository.

## 2026-12-03 17:51
- **Who:** hjtobler
- **What they asked:** Pull the latest changes from GitHub and summarize what my teammates changed since my last session.
- **What changed:** Added the GitHub remote and merged its latest `main` branch while preserving local root files. Recorded the request in the student's prompt log.
- **Worked:** Yes; fetched and merged remote commit `fc8f720` (merge commit `632a8ef`).

## 2026-12-03 17:51
- **Who:** hjtobler
- **What they asked:** Confirmed the configured student identity as `hjtobler; hjtobler@byu.edu`.
- **What changed:** Used the confirmed identity to maintain the correct individual prompt log.
- **Worked:** Yes; it matches the configured Git identity.

## 2026-12-03 17:59
- **Who:** hjtobler
- **What they asked:** Pull the latest from the repo.
- **What changed:** Pulled `origin/main`; it was already up to date. Recorded the request in the student's prompt log.
- **Worked:** Yes; local `main` already contained the latest GitHub commit.

## 2026-12-03 18:00
- **Who:** hjtobler
- **What they asked:** Why teammates' changes were not appearing after pulling.
- **What changed:** Fetched GitHub and traced the mismatch to the remote project's files being nested under `Final_project/`, while the local top-level project files are untracked.
- **Worked:** Yes; confirmed the updated specification and project files are present in the nested folder, and that GitHub currently has only the `main` branch.

## 2026-12-03 18:04
- **Who:** hjtobler
- **What they asked:** Split actual web-app development into nine specific phases, assigning phases 1–3 to Jack, 4–6 to Ethan, and 7–9 to Landon.
- **What changed:** Added an ordered, owner-assigned implementation plan with phase deliverables and completion checks to the current spec.
- **Worked:** Yes; the plan maps the existing app requirements into nine sequential phases.

## 2026-12-03 18:06
- **Who:** hjtobler
- **What they asked:** Keep the phase names associated with the tasks originally assigned to each person.
- **What changed:** Reviewed the original task assignments and requested clarification on reconciling those roles with the nine-phase ownership split.
- **Worked:** Pending clarification; no phase assignments changed yet.

## 2026-12-03 18:10
- **Who:** hjtobler
- **What they asked:** Create a 9- or 3-phase website build plan, split evenly among the three collaborators and aligned with the later project-history assignments.
- **What changed:** Added nine sequential phases with three phases per collaborator, preserving Jack's planning and integration role, Landon's beta CSV and testing role, and Ethan's construction and submission role.
- **Worked:** Yes; the plan includes phase deliverables and completion checks.

## 2026-12-03 18:15
- **Who:** hjtobler
- **What they asked:** Check whether phase 1 is complete.
- **What changed:** Compared phase 1's completion criteria with the spec and planning folder; identified the remaining planning and agreement steps.
- **Worked:** Yes; phase 1 is not fully complete yet.

## 2026-12-03 18:19
- **Who:** hjtobler
- **What they asked:** Complete phase 1.
- **What changed:** Created the navigation/data-flow planning note, mapped each page's inputs and outputs, documented dependencies and acceptance checks, and linked the plan from the spec.
- **Worked:** Planning deliverables are complete; Ethan and Landon still need to confirm the proposed plan.

## 2026-12-03 18:23
- **Who:** hjtobler
- **What they asked:** Commit these changes and push them to GitHub.
- **What changed:** Pushed the committed Phase 1 planning deliverables to GitHub `main`; recorded this request for the prompt log.
- **Worked:** Yes; the push advanced `main` to `f17b9bd`.

## 2026-12-04 10:01
- **Who:** LandonC-26
- **What they asked:** Pull the latest changes from GitHub and summarize what my teammates changed since my last session.
- **What changed:** Pulled `origin/main`; it was already up to date. Verified that no commits landed after the previous session.
- **Worked:** Yes; there were no new teammate changes to pull.

## 2026-12-05 18:07
- **Who:** LandonC-26
- **What they asked:** Make the Gantt chart rows two-fifths their current height and highlight active items red from start date to end date.
- **What changed:** Reduced schedule row height and added clipped red active-procurement date bands to both Gantt views, with a matching legend and spec update.
- **Worked:** Yes; targeted behavior checks and app smoke checks passed.

## 2026-12-05 18:14
- **Who:** LandonC-26
- **What they asked:** Extend red bars to cover active statuses, including submittals through on-site.
- **What changed:** Expanded red ranges to active submittal/procurement statuses and use submitted/order dates through actual/planned on-site dates.
- **Worked:** Yes; both Gantt views were checked in the browser.

## 2026-12-05 18:20
- **Who:** LandonC-26
- **What they asked:** Show actual milestone dates in the procurement log instead of task status columns.
- **What changed:** Replaced the status columns with actual submitted, order, architect-approval, and on-site date columns, retaining planned on-site.
- **Worked:** Yes; the procurement log was checked in the browser.

## 2026-12-05 18:38
- **Who:** LandonC-26
- **What they asked:** Show the dates tasks need to happen by from the CSV in the procurement log.
- **What changed:** Switched the date columns to submittal obtain-by, submittal due, and planned on-site dates.
- **Worked:** Yes; verified the columns and displayed sample dates in the browser.

## 2026-12-05 18:41
- **Who:** LandonC-26
- **What they asked:** Commit these changes and push them to GitHub.
- **What changed:** Confirmed the target-date changes were already committed and pushed; recorded this follow-up.
- **Worked:** Yes; the existing code commit was `7dd0612`, and this prompt-log update is being pushed separately.

## 2026-12-07 08:47
- **Who:** hjtobler
- **What they asked:** Pull the latest changes from GitHub and summarize what my teammates changed since my last session.
- **What changed:** Fast-forwarded `main` to `0d0a629` after preserving a pre-existing edit to the nested `Final_project/prompts.md`; summarized the app, dataset, hot-item, schedule, and procurement-log updates.
- **Worked:** Yes; the local branch now tracks `origin/main`.

## 2026-12-07 08:47
- **Who:** hjtobler
- **What they asked:** Make a procurement item clickable to show its process status, next step, and required date.
- **What changed:** Added clickable process details, milestone status/date summaries, and a next-step/target-date column to the procurement log; documented the behavior in the spec.
- **Worked:** Yes; verified details for submittal and ordered records in the browser.

## 2026-12-07 08:56
- **Who:** hjtobler
- **What they asked:** Add an overview section that prioritizes procurement materials needing attention soonest.
- **What changed:** Added a five-item focus queue that sorts overdue steps first, then dated steps by target date, with hot and critical-path tie-breakers; records without target dates follow dated items.
- **Worked:** Yes; browser validation showed overdue items ahead of upcoming targets and excluded completed records.

## 2026-12-07 09:10
- **Who:** hjtobler
- **What they asked:** Add this session's prompts to `prompts.md` and ensure future requests are logged there in its existing format.
- **What changed:** Backfilled the December 7 session prompts into the nested project log and documented the ongoing logging requirement.
- **Worked:** Yes; the project log and workspace log now both capture requests.

## 2026-12-07 09:13
- **Who:** hjtobler
- **What they asked:** Ask me questions about how I want the website aesthetics to be; I want it to look professional and clean, not like every other AI-generated website.
- **What changed:** Prepared a focused set of questions about visual direction, palette, typography, information density, and references.
- **Worked:** In progress; waiting for design preferences before styling changes.

## 2026-12-07 09:28
- **Who:** hjtobler
- **What they asked:** Selected a construction field-log direction, tan and emerald palette, balanced density, humanist sans typography, small material accents, and minimal decoration.
- **What changed:** Recorded the aesthetic direction. Styling is pending clarification about an existing uncommitted edit to the nested prompt log.
- **Worked:** In progress; no styling changes made yet.

## 2026-12-07 09:33
- **Who:** hjtobler
- **What they asked:** preserve_append_only
- **What changed:** Preserved the existing uncommitted changes to the nested prompt log and appended only new entries.
- **Worked:** Yes; existing edits were left untouched.

## 2026-12-07 09:37
- **Who:** hjtobler
- **What they asked:** now change the fonts to be more modernized but very readable
- **What changed:** Applied the approved warm field-log visual style and modernized the app typography with a readable humanist system-font stack.
- **Worked:** Yes; verified the overview, procurement log, process dialog, and schedule views in the browser.

## 2026-12-07 09:44
- **Who:** hjtobler
- **What they asked:** has this been updated (tagged `Final_project/prompt-logs/hjtobler.md`)
- **What changed:** Checked the tagged nested personal prompt log against the workspace log and project prompt history.
- **Worked:** Yes; the tagged file is still current only through December 3.

## 2026-12-07 09:50
- **Who:** hjtobler
- **What they asked:** update hjtobler.md (tagged `Final_project/prompt-logs/hjtobler.md`)
- **What changed:** Appended the missing December 7 prompt history to the tagged nested personal prompt log.
- **Worked:** Yes; the nested file now includes the December 7 requests and responses.

## 2026-12-07 09:55
- **Who:** hjtobler
- **What they asked:** is our app fully functioning? does it have any bugs? (tagged `Final_project/app.js`)
- **What changed:** Reviewed the app against the spec and ran browser smoke and targeted CSV/date checks; found two edge cases.
- **Worked:** Yes; identified a malformed-backup validation gap and a month-end fractional order-by discrepancy.

## 2026-12-07 10:01
- **Who:** hjtobler
- **What they asked:** go ahead and fix those bugs
- **What changed:** Fixed stored-record lead-time validation and fractional-month order-by calculations; recorded focused regression results.
- **Worked:** Yes; invalid lead times were rejected and the month-end calculations matched the spec.

## 2026-12-07 10:05
- **Who:** hjtobler
- **What they asked:** Commit these changes and push them to GitHub. (tagged `Final_project/prompts.md`)
- **What changed:** Committed the pending nested project prompt-log updates and pushed the commit to GitHub.
- **Worked:** Yes; the requested commit was pushed to GitHub.

## 2026-12-07 10:07
- **Who:** hjtobler
- **What they asked:** have you committed all changed made in this session (tagged `Final_project/app.js`)
- **What changed:** Checked the latest local and remote commits and identified remaining untracked project files.
- **Worked:** Partly; app and prompt-log changes are committed and pushed, but untracked files remain.

## 2026-12-07 22:53
- **Who:** LandonC-26
- **What they asked:** Pull the latest changes from GitHub and summarize what my teammates changed since my last session.
- **What changed:** Pulled the latest `origin/main` updates and summarized the procurement focus queue/process details, visual redesign, and validation fixes.
- **Worked:** Yes; local `main` fast-forwarded from `0d0a629` to `5889027`.

## 2026-12-07 23:25
- **Who:** LandonC-26
- **What they asked:** Compare the project with the class requirements and rubric, assess team performance, and identify missing work.
- **What changed:** Audited the tracked repository layout, README/screenshots, spec and validation records, member prompt logs, commit authors, and available GitHub collaborator-check access.
- **Worked:** Yes; identified concrete completed areas and remaining submission risks. GitHub collaborator membership could not be verified through the available read-only integration.
