## 2026-12-04 10:01 (local time)
**Prompt:**
> Pull the latest changes from GitHub and summarize what my teammates changed since my last session.

**Summary of response:** Pulled `origin/main`; it was already up to date. Verified that no commits landed after the previous session and summarized the result.
**Files changed:** `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-05 18:07 (local time)
**Prompt:**
> Great now also improve the gantt charts, make them more readable by having the rows be 2/5ths of their current height and if na item is active have it be visually noticable with red highlight from the start date to the end date so if it several cells that are filled.

**Summary of response:** Reduced Gantt row height and added a red active-procurement range between entered order and planned on-site dates in both schedule views. Updated the spec, ran validation, and committed and pushed the changes.
**Files changed:** `Final_project/app.js`, `Final_project/styles.css`, `Final_project/spec.md`, `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-05 18:14 (local time)
**Prompt:**
> update the red bars to include any active status now just what it was before. if hte submittal has been submitted to it is on site it should have a red bar.

**Summary of response:** Expanded red timeline bands to cover active submittal and procurement statuses, using entered submitted/order and actual/planned on-site dates. Updated the spec, verified both Gantt views, and committed and pushed the changes.
**Files changed:** `Final_project/app.js`, `Final_project/spec.md`, `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-05 18:20 (local time)
**Prompt:**
> lastly in the procurement log its self, screen 4 include the actualy dates in the columns. that information is important. fit it in there and have the dates instead of the status of the tasks.

**Summary of response:** Replaced the submittal and procurement status columns with actual milestone-date columns, while keeping the planned on-site date and making the table horizontally scrollable as needed. Updated the spec and validated the log in the browser.
**Files changed:** `Final_project/app.js`, `Final_project/styles.css`, `Final_project/spec.md`, `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-05 18:38 (local time)
**Prompt:**
> the dates in the procurement log need to be the dates it needs to happen by. the dates inthe csv file.

**Summary of response:** Changed the procurement-log date columns to show the CSV target dates: submittal obtain-by, submittal due, and planned on-site. Reduced the table's minimum width and verified the displayed sample dates in the browser.
**Files changed:** `Final_project/app.js`, `Final_project/styles.css`, `Final_project/spec.md`, `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-05 18:41 (local time)
**Prompt:**
> Commit these changes and push them to GitHub.

**Summary of response:** Confirmed the procurement-log target-date changes were already committed as `7dd0612` and pushed to `origin/main`. Recorded this follow-up request and pushed its prompt-log entry.
**Files changed:** `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-07 22:53 (local time)
**Prompt:**
> Pull the latest changes from GitHub and summarize what my teammates changed since my last session.

**Summary of response:** Pulled `origin/main` from `0d0a629` through `5889027` and summarized the procurement focus queue/process details, visual refresh, and validation fixes.
**Files changed:** `prompt-logs/LandonC-26.md`, `prompts.md`

## 2026-12-07 23:25
**Prompt:**
> here are the requirements for this class project:
>
> ## What Your Project Must Include
>
> - **A working app,** built as the web app or desktop app your spec describes.
> - **Substance:** The app must do real work for its users, such as calculating, simulating, mapping, scheduling, tracking, or managing something. A page that only shows fixed information is not enough.
> - **A final spec** (`spec.md`) updated to match what you actually built, including the Validation plan section from Part 1.
> - **Documentation:** A `README.md` at the top of the repository with:
>   - What the app does and who it is for
>   - How to use it, with at least two screenshots
>   - How to run it: the GitHub Pages address, or the packages to install and the command to start it
>   - A report of how each team member contributed
>   - Links to any outside resources and data sources you used
> - **Prompt logs** (`prompt-logs/`), one per team member, kept by the agent throughout the project
> - **A GitHub repository** containing all of the above, with every team member added as a collaborator
>
>
> How did we do as a team and what are we missing?
>
>
> Also here is a rubric to use:
>
>
> |                                                                              **Item**                                                                             | **Points Possible** |
> | :---------------------------------------------------------------------------------------------------------------------------------------------------------------: | :-----------------: |
> |                                                       App works as described in the final spec, without bugs                                                      |          19         |
> |                                                           Substance: the real, useful work the app does                                                           |          10         |
> |                                                                  Final spec, with validation plan                                                                 |          10         |
> |                                Validation: prompt logs and presentation show the team ran the validation plan and fixed what failed                               |          15         |
> |                                                        README: description, usage, screenshots, how to run                                                        |          6          |
> | Prompt logs: one per team member in `prompt-logs/`, complete through the project, in the required format (date and time, verbatim prompt, summary, files changed) |          5          |
> |                                                                           **Teamwork:**                                                                           |                     |
> |                                        Commit history and prompt log show every team member working throughout the project                                        |          10         |
> |                                                             Report of each team member's contribution                                                              |          5          |
> |                                                  Presentation and demo (5 of these points are for being present)                                                  |          10         |
> |                                                                           TA wow factor                                                                           |          10         |
> |                                                                             **Total**                                                                             |         100         |
>
**Summary of response:** Compared the repository layout, app/spec/validation files, screenshots, prompt logs, and commit authors with the class requirements. Identified documentation, repository-root placement, team contribution evidence, prompt-log coverage, presentation evidence, and collaborator verification gaps.
**Files changed:** `prompt-logs/LandonC-26.md`, `prompts.md`, `Final_project/prompts.md`
