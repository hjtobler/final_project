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

### Workflow for future changes
Pull the latest project changes before starting. Update the spec when a requirement changes, implement the agreed change, and run the relevant acceptance and validation checks. Review the result, then commit and push changes that pass validation. Assignment of ongoing feature ownership and detailed handoff responsibilities is deferred for the team to decide.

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
