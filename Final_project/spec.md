# Procurement Overview

## Purpose and users
The Procurement Overview is a presentation-ready desktop web app for a GC project engineer to track submittals, procurement, and material delivery. The engineer is the sole editor. The app is for a school project demonstration, not production use or live team coordination.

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

Procurement status values are **Not ordered**, **Ordered**, **In transit**, and **On site**. The project engineer updates statuses and actual dates. Dates do not automatically change statuses; show a validation warning when a milestone status and its actual date appear inconsistent.

## Flags and schedule behavior
- **Critical path:** the engineer manually marks each record Yes or No. The app does not calculate critical path or float. Remove the float field and do not imply that critical-path status is calculated.
- **Hot:** a record is hot when its critical-path flag is Yes.
- **Long lead:** a record is long lead when its lead time exceeds two calendar months.
- **Submittal due/overdue:** an incomplete submittal is due on its submit-by date and overdue after that date. Submitted, Approved, and Not required records are not listed as incomplete.
- **Delivery overdue:** a record is overdue for delivery after its planned on-site date when its actual on-site date is blank.
- The two-week look-ahead uses submittal obtain-by and submit-by dates. The three-month procurement schedule uses order, architect approval, and on-site dates. These are date-based displays, not calculated schedules.

## Data entry, saving, and CSV
- Provide sample records on first launch. The engineer can enter records manually or import them from CSV.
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

### Validation Plan
For every part and feature of this app, test that it works as intended. If a test fails, fix the bug until it passes. Then test for accidental mistakes, such as trying to upload an Excel file to a CSV-only dropbox. If those tests fail, identify the problem and ask the user for clarification about the direction of the fix. After those tests pass, stress test the app to twice its intended capacity. If something crashes or breaks, diagnose the fault and ask the user which direction to take the patch. The validation session is complete when these tests pass.

### Team Workflow Plan
Jack and Landon chose the problem.
Jack set up the repository, GitHub, and VS Code file outline.
Landon wrote a rough outline of the spec to elaborate on.
Ethan elaborated on the spec and finalized it for use in building the app.
Landon and Jack added and elaborated on the validation and team workflow plans.
Landon wrote the app users, screens, and structure section.

### App Users, Screens, & Structure
The users will be project managers and project engineers.

There will be four screens: an overview, a three-month look-ahead Gantt chart, a three-month critical-path Gantt chart, and the full procurement log with all its rows and columns.

The structure is a web app that uses CSV files.
