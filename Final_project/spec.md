# Procurement Overview

## Purpose and users
The Procurement Overview is a presentation-ready desktop web app for general-contractor project engineers and project managers to track submittals, procurement, and material delivery. Both roles may edit the project on the same device. The app is for a school project demonstration, not production use or live team coordination.

## Core pages
- **Overview:** show hot items, submittals due or overdue, long-lead items, a two-week submittal look-ahead, and a critical-path summary. Each count and item links to the matching procurement-log records.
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
- **Dates:** date inputs for submittal obtain-by, submittal due, actual submitted, actual order, actual architect approval, planned on-site, and actual on-site dates. Dates are optional and use `YYYY-MM-DD`.
- **Notes:** optional text.

CSV import uses these same fields and validates required values, date formats, allowed status values, and duplicate schedule IDs before importing. The Data entry, saving, and CSV section defines import, export, backup, and restore behavior.

## Calculations

The app compares entered values and dates to produce flags and date-based views. It does not create or reschedule activities.

- **Long lead:** flag a record when its lead time is greater than two calendar months.
- **Hot item:** flag a record as hot when its manually entered critical-path value is Yes. The app does not calculate critical-path membership or float.
- **Submittal timing:** when a submit-by date is set, compare the current date with it for records whose status is not Submitted, Approved, or Not required. A matching date is due; a later current date is overdue; a future submit-by date is not yet due.
- **Delivery timing:** when a planned on-site date is set, flag a record as delivery overdue if that date is before the current date and its actual on-site date is blank.
- **Status/date validation:** compare milestone statuses with their associated actual dates and show a warning when they appear inconsistent. Warnings do not change the entered status or date.
- **Timeline placement:** place each procurement milestone on the schedule using its entered date. The two-week view spans the next 14 calendar days; three-month views span the next three calendar months. Compress weekends visually but keep them visible. Do not infer milestone dates, task durations, or dependencies.

## Outputs

- **Overview:** hot-item, submittal due/overdue, and long-lead summaries; a two-week submittal look-ahead; and a critical-path summary. Summary items link to the matching procurement-log records.
- **Three-month procurement schedule:** a Gantt-style timeline with order, architect-approval, and on-site date markers.
- **Three-month critical-path look-ahead:** a Gantt-style timeline showing records manually marked as critical path, with their dates and statuses.
- **Procurement log:** searchable, sortable, filterable records with controls to add, edit, and delete entries.
- **Feedback and files:** status/date warnings, CSV import row errors and valid/rejected counts, downloadable CSV exports, and downloadable/restorable JSON backups.

## Flags and schedule behavior
- **Critical path:** the engineer manually marks each record Yes or No. The app does not calculate critical path or float. Remove the float field and do not imply that critical-path status is calculated.
- **Hot:** a record is hot when its critical-path flag is Yes.
- **Long lead:** a record is long lead when its lead time exceeds two calendar months.
- **Submittal due/overdue:** an incomplete submittal is due on its submit-by date and overdue after that date. Submitted, Approved, and Not required records are not listed as incomplete.
- **Delivery overdue:** a record is overdue for delivery after its planned on-site date when its actual on-site date is blank.
- The two-week look-ahead uses submittal obtain-by and submit-by dates. The three-month procurement schedule uses order, architect approval, and on-site dates. These are date-based displays, not calculated schedules.

## Data entry, saving, and CSV
- Provide sample records on first launch. A project engineer or project manager can enter records manually or import them from CSV.
- Save the current project in the browser so it remains available after closing and reopening the app in the same browser on the same device. Provide a downloadable and restorable JSON project backup.
- Provide a downloadable CSV template and export records using the same CSV columns. CSV import/export is separate from the JSON project backup.
- Use these CSV columns: `schedule_id`, `material_name`, `construction_phase`, `lead_time_months`, `submittal_status`, `submittal_obtain_by_date`, `submittal_due_date`, `submittal_submitted_date`, `procurement_status`, `order_date`, `architect_approval_date`, `planned_on_site_date`, `actual_on_site_date`, `critical_path`, and `notes`.
- Schedule ID, material name, both status fields, lead time, and critical-path flag are required. Dates and notes may be blank. Dates use `YYYY-MM-DD`; lead time is a number of calendar months; critical path is `Yes` or `No`; status values must match the listed options.
- Import adds records to the current project. Before importing, validate the file and show row-level errors. Do not silently skip invalid rows. Reject rows with missing or invalid required values, invalid dates, or schedule IDs duplicated in the file or current project. Show valid and rejected row counts, then import valid rows only after confirmation.
- Deleting a record requires confirmation. Export the current records in the template's column format.

## Scope and limitations
The app runs in a desktop browser and stores data only in that browser on that device. It has no accounts, server storage, cross-device synchronization, live multi-user editing, native mobile layout, or automatic critical-path/float calculations. This is a procurement tracking and presentation app, not a scheduling app.

## Acceptance checks
- Create and edit a record; verify its changes appear in the log, overview, and relevant schedule views, then reload the app and confirm the record remains.
- Mark a record critical path and verify it appears in the critical-path view and is flagged hot, without any calculated float.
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
- The initial plan assigned build-phase planning to Jack, beta CSV preparation to Landon, app construction and final review to Ethan, and testing and polish to Jack and Landon.

### Nine-phase implementation plan

Complete the phases in order. Each phase ends with its stated check passing before the next phase begins. Build the app in `index.html` and keep all screens connected to the same procurement log.

1. **Jack — Data model and persistence:** Define the procurement record fields and allowed status values from this spec; implement first-launch sample records and browser save/load on the same device. **Done when** records survive closing and reopening the app, and required fields and status values are represented consistently.
2. **Jack — Procurement log and record editing:** Build the log with add, edit, delete-with-confirmation, search, sort, and filter. Validate required fields, unique schedule IDs, nonnegative lead time, valid dates, and status values; show status/date warnings without changing user entries. **Done when** creating, editing, deleting, and reloading records passes the related acceptance checks.
3. **Jack — CSV and JSON data workflows:** Implement the CSV template, import, and export, plus separate JSON backup and restore. Validate imported rows and duplicate IDs, report row-level errors and valid/rejected counts, and require confirmation before adding valid rows. **Done when** valid rows import, invalid rows are reported without silent loss, exports match the template, and a backup restores the project.
4. **Ethan — App navigation and overview:** Build navigation for the overview, both schedule pages, and procurement log. Add the hot-item, submittal due/overdue, and long-lead summaries, the next-14-calendar-day submittal look-ahead, and the critical-path summary; link each summary to matching log records. **Done when** overview counts and links reflect the current log.
5. **Ethan — Three-month procurement schedule:** Build the Gantt-style procurement view using entered order, architect-approval, and on-site dates. Show the next three calendar months, compress weekends visually while keeping them visible, and do not infer durations or dates. **Done when** each dated milestone appears in the correct time position and the view updates after a log edit.
6. **Ethan — Critical-path view and screen integration:** Build the three-month critical-path look-ahead using only records manually marked Yes, displaying their relevant dates and statuses. Connect all screens to the same current log and ensure log changes update summaries and schedules. **Done when** manually changing a record's critical-path flag or dates updates the relevant views without calculating float or critical-path membership.
7. **Landon — Beta data and test fixtures:** Prepare representative first-launch records and CSV fixtures in `01_data/`, covering the allowed statuses, critical-path choices, long-lead items, date states, and valid and invalid import cases. **Done when** the fixtures exercise the required app behaviors and valid CSV files follow the documented column format.
8. **Landon — End-to-end validation and defect triage:** Run the acceptance, invalid-input, regression, and capacity checks in this spec, including save/reload, CSV and JSON workflows, linked views, and up to 250 records. Record results in `02_validation/`; route feature defects to the phase owner and verify each fix. **Done when** required checks pass and no records are lost or silently discarded.
9. **Landon — Final polish and release handoff:** Apply consistent desktop presentation polish across all screens, verify labels and empty/error states, and run a final end-to-end smoke check from first launch through data entry, schedule review, export, and backup restore. Confirm the GitHub Pages entry point and hand off the completed validation results. **Done when** the final smoke check passes and the release matches the scope and limitations in this spec.

### Workflow for future changes
Pull the latest project changes before starting. Update the spec when a requirement changes, implement the agreed change, and run the relevant acceptance and validation checks. Review the result, then commit and push changes that pass validation. The nine-phase plan assigns ownership for this build; ownership of later feature work remains for the team to decide.

## App Users, Screens, & Structure

### Users and editing
Project engineers and project managers are the intended users. Either may add, edit, search, sort, filter, or delete procurement records on the same device. There are no separate account roles or simultaneous multi-user editing.

### Screens
1. **Overview:** hot-item, submittal due/overdue, and long-lead summaries; a two-week submittal look-ahead; and a critical-path summary. Summary items link to the matching procurement-log records.
2. **Three-month procurement schedule:** a Gantt-style view of order, architect-approval, and on-site date markers.
3. **Three-month critical-path look-ahead:** a Gantt-style view of records manually marked as critical path, with relevant dates and statuses.
4. **Procurement log:** the source of truth for records and the controls for adding, editing, removing, searching, sorting, and filtering them.

### Data structure and flow
The app is a desktop web app. Users may enter records manually or import a CSV file; the other screens display data from the current procurement log. The project is saved in the current browser on the same device, with JSON backup/restore. CSV is used for record import and export, not as the app's persistent storage format. Detailed layout and navigation behavior remain open for later design.
