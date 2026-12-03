# Procurement Overview

## Brief specification

### Purpose and users
The Procurement Overview helps project engineers and managers coordinate with trade partners on submittals, procurement, orders, and deliveries. It highlights schedule risks and long-lead materials so the team can act before work is delayed.

### Core pages
- **Overview:** hot items, submittals due or overdue, long-lead items, a two-week look-ahead Gantt chart submittal schedule, and a critical-path overview.
- **Three-month procurement schedule:** a Gantt chart of procurement activities.
- **Three-month critical-path look-ahead:** milestones and activities affecting the critical path.
- **Procurement log:** the project's procurement records.

### Procurement records
Each record includes a schedule ID, material name, construction phase, lead time, submittal status, dates to obtain and submit the submittal, order date, approval date, on-site date, float, and notes.

### Schedule and flags
- Users enter schedule milestones and predecessor relationships. The app uses them to identify the critical path and float; float is shown with the relevant procurement record.
- Flag an item as **hot** when it affects the critical path or has no remaining float.
- Flag an item as **long lead** when its lead time exceeds two months.
- An incomplete submittal action is **due** on its scheduled date and **overdue** starting the following day.
- Schedule views use individual workdays and visually compress, but still show, weekends.

### Data
Provide sample procurement data and support CSV import and export. Changes are not saved after the current session; the first version has no persistent or shared team storage.

### To elaborate later
Specify field formats and allowed values, exact schedule and float calculation rules, CSV columns, detailed page behavior and mobile layout, and hand-worked validation cases.

### Out of scope for the first version
Persistent storage and live multi-user team data. This is not a scheduling app this will take imported schedules and use that.
