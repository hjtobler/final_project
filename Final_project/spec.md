# Procurement Overview

## Purpose and users
The Procurement Overview is a presentation-ready desktop web app for general-contractor project engineers and project managers to track submittals, procurement, and material delivery. Both roles may edit the project on the same device. The app is for a school project demonstration, not production use or live team coordination.

## Core pages
- **Overview:** show hot cost items, submittals due or overdue, long-lead items, a two-week submittal look-ahead, and a separate critical-path summary. Each count and item links to the matching procurement-log records.
- **Three-month procurement schedule:** show procurement milestone dates from the log as markers on a Gantt-style timeline; do not calculate task durations.
- **Three-month critical-path look-ahead:** show only records manually marked as critical path, with their relevant dates and statuses.
- **Procurement log:** the source of truth for all records and the data used by the other pages. Support searching, sorting, filtering, adding, editing, and deleting records.

All pages update when the log changes. Schedule views show individual workdays and compress, but still show, weekends. The two-week view covers the next 14 calendar days; three-month views cover the next three calendar months.

## Procurement records
Each record has:
- Unique schedule ID, material name, construction phase, and lead time in calendar months.
- Submittal status, obtain-by date, submit-by date, and actual submitted date.
- Procurement status, actual order date, actual architect approval date, planned on-site date, and actual on-site date.
- A manually assigned critical-path flag (Yes/No) and notes.

Submittal status values are **Not started**, **In progress**, **Submitted**, **Approved**, **Revise and resubmit**, and **Not required**.

Procurement status values are **Not ordered**, **Ordered**, **In transit**, and **On site**. A project engineer or project manager updates statuses and actual dates. Dates do not automatically change statuses; show a validation warning when a milestone status and its actual date appear inconsistent.

## Inputs

The procurement log is the source of truth. Users can enter records in the app, import them from CSV, or restore a JSON project backup. Include sample records on first launch.

Each record uses these inputs:
- **Required fields:** unique schedule ID, material name, lead time, submittal status, procurement status, and critical-path flag.
- **Text:** schedule ID, material name, and construction phase use text inputs; construction phase and notes are optional.
- **Lead time:** a nonnegative number of calendar months.
- **Submittal status:** dropdown with Not started, In progress, Submitted, Approved, Revise and resubmit, or Not required.
- **Procurement status:** dropdown with Not ordered, Ordered, In transit, or On site.
- **Critical-path flag:** Yes/No selection entered by the user.
- **Dates:** date inputs for submittal obtain-by, submittal due, actual submitted, actual order, actual architect approval, planned on-site, and actual on-site dates. Dates are optional and displayed and entered as `M/D/YYYY` (one- or two-digit month and day, four-digit year), independent of browser locale.
- **Notes:** optional text.

CSV import uses these same fields and validates required values, date formats, allowed status values, and duplicate schedule IDs before importing. The Data entry, saving, and CSV section defines import, export, backup, and restore behavior.

## Calculations

The app compares entered values and dates to produce flags and date-based views. It does not create or reschedule activities.

- **Long lead:** flag a record when its lead time is greater than two calendar months.
- **Hot cost item:** flag a record as hot only when its manually entered critical-path value is Yes and an important milestone is incomplete and due within the applicable look-ahead window.
- **Submittal timing:** when a submit-by date is set, compare the current date with it for records whose status is not Submitted, Approved, or Not required. A matching date is due; a later current date is overdue; a future submit-by date is not yet due.
- **Delivery timing:** when a planned on-site date is set, flag a record as delivery overdue if that date is before the current date and its actual on-site date is blank.
- **Status/date validation:** compare milestone statuses with their associated actual dates and show a warning when they appear inconsistent. Warnings do not change the entered status or date.
- **Timeline placement:** place each procurement milestone on the schedule using its entered date. The two-week view spans the next 14 calendar days; three-month views span the next three calendar months. Compress weekends visually but keep them visible. Do not infer milestone dates, task durations, or dependencies.
- **Gantt row sizing:** use rows two-fifths the height of the previous 54 px timeline tracks (21.6 px) while keeping record labels legible.
- **Active status range:** show a red band when a record has an active submittal status (In progress, Submitted, Approved, or Revise and resubmit) or an active procurement status (Ordered, In transit, or On site). Start with the actual submitted date when the submittal has been submitted; otherwise use the actual order date. End with the actual on-site date when present; otherwise use the planned on-site date. Require both entered dates in chronological order, clip the visible band to the timeline period, and do not infer missing dates or task durations.

## Outputs

- **Overview:** hot cost-item, submittal due/overdue, and long-lead summaries; a two-week submittal look-ahead; a separate critical-path summary; and a focus-next list of incomplete procurement steps. The focus list ranks overdue steps first, then the nearest recorded or explicitly calculated target dates, with hot and critical-path records breaking ties and missing target dates after dated items. Summary items link to the matching procurement-log records.
- **Three-month procurement schedule:** a Gantt-style timeline with order, architect-approval, and on-site date markers. Show active submittal/procurement ranges in red between their entered start and end dates.
- **Three-month critical-path look-ahead:** a Gantt-style timeline showing records manually marked as critical path, with their dates and statuses. Show active submittal/procurement ranges in red between their entered start and end dates.
- **Procurement log:** searchable, sortable, filterable records with controls to add, edit, and delete entries. Show the submittal obtain-by, submittal due, and planned on-site target dates in the table instead of submittal and procurement status columns. Include a next-step/target-date column and let users open a record's procurement process details from its material name.
- **Feedback and files:** status/date warnings, CSV import row errors and valid/rejected counts, downloadable CSV exports, and downloadable/restorable JSON backups.

## Flags and schedule behavior
- **Critical path:** the engineer manually marks each record Yes or No. The app does not calculate critical path or float. Remove the float field and do not imply that critical-path status is calculated.
- **Hot cost item:** a record is hot only when its critical-path flag is Yes and at least one important milestone is incomplete and due within the applicable look-ahead window. Critical-path status alone does not make an item hot. Include overdue, incomplete milestones.
- **Hot-item look-ahead window:** use 7 calendar days when lead time is greater than one calendar month; use 4 calendar days when lead time is one month or less.
- **Hot-item milestones:** an incomplete submittal's obtain-by or submit-by date; the derived order-by date when procurement is Not ordered and the actual order date is blank; or the planned on-site date when procurement is not On site and the actual on-site date is blank. A submittal is complete when its status is Submitted, Approved, or Not required. Derive order-by by subtracting lead time in calendar months from the planned on-site date; for fractional months, subtract whole months with day clamping, then subtract the fractional part of the preceding calendar month in days.
- **Long lead:** a record is long lead when its lead time exceeds two calendar months.
- **Submittal due/overdue:** an incomplete submittal is due on its submit-by date and overdue after that date. Submitted, Approved, and Not required records are not listed as incomplete.
- **Delivery overdue:** a record is overdue for delivery after its planned on-site date when its actual on-site date is blank.
- The two-week look-ahead uses submittal obtain-by and submit-by dates. The three-month procurement schedule uses order, architect approval, and on-site dates. These are date-based displays, not calculated schedules.

## Data entry, saving, and CSV
- Provide sample records on first launch. A project engineer or project manager can enter records manually or import them from CSV.
- Save the current project in the browser so it remains available after closing and reopening the app in the same browser on the same device. Provide a downloadable and restorable JSON project backup.
- Provide a downloadable CSV template and export records using the same CSV columns. CSV import/export is separate from the JSON project backup.
- Use these CSV columns: `schedule_id`, `material_name`, `construction_phase`, `lead_time_months`, `submittal_status`, `submittal_obtain_by_date`, `submittal_due_date`, `submittal_submitted_date`, `procurement_status`, `order_date`, `architect_approval_date`, `planned_on_site_date`, `actual_on_site_date`, `critical_path`, and `notes`.
- Schedule ID, material name, both status fields, lead time, and critical-path flag are required. Dates and notes may be blank. Nonblank dates use `M/D/YYYY` in the app and CSV import/export and must be valid calendar dates. Lead time is a number of calendar months; critical path is `Yes` or `No`; status values must match the listed options.
- Import adds records to the current project. Before importing, validate the file and show row-level errors. Do not silently skip invalid rows. Reject rows with missing or invalid required values, invalid dates, or schedule IDs duplicated in the file or current project. Show valid and rejected row counts, then import valid rows only after confirmation.
- Deleting a record requires confirmation. Export the current records in the template's column format.

## Scope and limitations
The app runs in a desktop browser and stores data only in that browser on that device. It has no accounts, server storage, cross-device synchronization, live multi-user editing, native mobile layout, or automatic critical-path/float calculations. This is a procurement tracking and presentation app, not a scheduling app.

## Acceptance checks
- Create and edit a record; verify its changes appear in the log, overview, and relevant schedule views, then reload the app and confirm the record remains.
- Select a record from the log or another page and verify its current process statuses, next step, available target date, and any missing-date or status/date warnings are clear. Do not invent dates when no target is recorded.
- Verify the overview focus list puts overdue next steps before future dates, sorts dated work from soonest to latest, shows missing target dates after dated work, and excludes records marked complete.
- Mark a record critical path and verify it appears in the critical-path view but is not hot unless an important milestone is incomplete and due within its 4- or 7-day window. Verify an item becomes hot at the inclusive window boundary, remains hot when overdue and incomplete, and is not hot when the milestone is complete or the record is not critical path. Confirm no float is calculated.
- Verify submittal due/overdue and delivery overdue behavior around their respective dates.
- Import valid template CSV rows; verify duplicates and invalid dates are reported and not silently imported. Export the records and verify the exported columns match the template.
- Download a JSON backup, change or remove a record, restore the backup, and verify the original project data returns.

## Validation Plan

### Test stages
1. **Feature checks:** Verify the acceptance checks above, including record creation and editing, status warnings, overview links and counts, schedule markers, critical-path flags, saving after reload, and JSON backup/restore.
2. **Invalid-input checks:** Try unsupported files (such as Excel instead of CSV), missing or invalid required values, invalid dates/statuses, duplicate schedule IDs, malformed CSV, and malformed JSON backups. Confirm errors identify the problem and do not silently corrupt or discard project data.
3. **Regression checks:** After a fix, rerun the failing check and the related acceptance checks to confirm the correction did not break another feature.
4. **Capacity checks:** Typical use is expected to contain about 50–100 procurement records. Test lists, filters, schedule views, CSV import/export, and save/reload with up to 250 records. The app must remain usable without crashing or losing records.

### Handling failures and completion
Fix clear defects and rerun the affected tests. Ask the user for direction only when the failure exposes an unclear requirement or product decision. The validation session is complete when the acceptance, invalid-input, regression, and 250-record capacity checks pass. A precise response-time target is not yet defined.

## Team Workflow Plan

### Project history
- Jack and Landon chose the problem.
- Jack set up the repository, GitHub, and VS Code file outline.
- Landon wrote the initial spec outline.
- Ethan elaborated on the spec for implementation.
- Landon and Jack added the validation and team workflow plans.
- Landon wrote the initial app users, screens, and structure section.
- Jack plans the phases of building the app
- Landon create the beta csv files that the app will use
- Ethan construct the phases of the app
- jack and Landon will test and polish the app for its function and looks.
- Ethan will give it a final look and submit the app.

### Nine-phase implementation plan

Use nine sequential phases so each person owns three phases and the work follows the responsibilities above: Jack leads planning and integration/polish, Landon owns beta CSVs and testing, and Ethan leads app construction and final submission. Complete each phase's check before moving to the next.

1. **Jack — Plan the build:** Break this spec into page-level requirements, data fields, screen flows, and acceptance checks. Sketch the navigation and identify dependencies between the procurement log, overview, and schedules. **Done when** the team has agreed to the build sequence and the page inputs, outputs, and dependencies in [the Phase 1 planning note](../00_planning/phase-1-navigation.md) map to this spec.
2. **Ethan — App foundation:** Build the single-page app shell in `index.html`, define the shared procurement-record model and status values, and implement browser save/load plus initial sample records. **Done when** the app opens, loads the shared record structure, and records persist after reload in the same browser.
3. **Landon — Beta CSV data:** Create valid beta CSV data and separate invalid-import fixtures in `01_data/`. Cover the documented fields, allowed statuses, critical-path choices, long-lead records, and date cases. **Done when** the valid file matches the documented columns and fixtures exercise the required import edge cases.
4. **Jack — Procurement log:** Build the record list and add/edit/delete workflows, including confirmation before deletion, search, sorting, filtering, and validation for required fields, unique IDs, lead time, dates, and statuses. Show status/date warnings without silently changing entries. **Done when** the log acceptance checks pass and edits persist after reload.
5. **Ethan — Overview and schedule screens:** Build the overview, three-month procurement schedule, and three-month critical-path look-ahead from the shared log. Add the required summaries, date markers, and summary links; keep weekends visible while compressing them and do not calculate durations or critical path. **Done when** each view reflects log data and links to the matching records.
6. **Landon — Import, export, and backups:** Implement CSV template download, validated CSV import/export, and separate JSON backup/restore using the beta files. Report row-level errors, duplicate IDs, and valid/rejected counts; require confirmation before importing valid rows. **Done when** valid imports work, invalid rows are reported without silent loss, exports match the template, and backup restore returns the saved project.
7. **Jack — Cross-screen integration and polish:** Connect navigation, overview links, log filters, schedules, and status/date warnings; resolve layout and interaction inconsistencies across screens. **Done when** adding or editing a record updates every relevant view and the desktop workflow is consistent end to end.
8. **Landon — Acceptance testing and refinement:** Run the acceptance, invalid-input, regression, and capacity checks in this spec, including CSV/JSON workflows and up to 250 records. Record results in `02_validation/`, coordinate visual polish with Jack, and route defects to the phase owner. **Done when** required checks pass with no lost records or silent import failures.
9. **Ethan — Final review and submission:** Review the completed app against this spec, verify the GitHub Pages entry point, run a final smoke check, and prepare the submission handoff. **Done when** the final check passes and the submitted app matches the stated scope and limitations.

### Workflow for future changes
Pull the latest project changes before starting. Update the spec when a requirement changes, implement the agreed change, and run the relevant acceptance and validation checks. Review the result, then commit and push changes that pass validation. The nine phases preserve the project-history responsibilities; ownership of later feature work remains for the team to decide.

## App Users, Screens, & Structure

### Users and editing
Project engineers and project managers are the intended users. Either may add, edit, search, sort, filter, or delete procurement records on the same device. There are no separate account roles or simultaneous multi-user editing.

### Screens
1. **Overview:** hot cost-item, submittal due/overdue, and long-lead summaries; a two-week submittal look-ahead; and a separate critical-path summary. Summary items link to the matching procurement-log records.
2. **Three-month procurement schedule:** a Gantt-style view of order, architect-approval, and on-site date markers.
3. **Three-month critical-path look-ahead:** a Gantt-style view of records manually marked as critical path, with relevant dates and statuses.
4. **Procurement log:** the source of truth for records and the controls for adding, editing, removing, searching, sorting, and filtering them.

### Data structure and flow
The app is a desktop web app. Users may enter records manually or import a CSV file; the other screens display data from the current procurement log. The project is saved in the current browser on the same device, with JSON backup/restore. CSV is used for record import and export, not as the app's persistent storage format. Navigation and page data flow are defined in [the Phase 1 planning note](../00_planning/phase-1-navigation.md).

### Visual direction
Use a professional, clean construction field-log aesthetic with balanced information density. Use light tan surfaces with emerald-green accents, a modern, readable humanist sans-serif, and small material/category accents. Keep decoration minimal and avoid gradients and glass effects while preserving clear contrast for status colors.
