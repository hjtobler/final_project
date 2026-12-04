# Phase 1: Navigation and data-flow plan

**Owner:** Jack

**Status:** Draft for team review; Ethan and Landon have not yet confirmed the sequence.

## Proposed navigation

```text
Launch
  -> Load saved project (or initialize sample records on first launch)
  -> Overview
       |-> Summary or look-ahead item -> Procurement Log, filtered to matching records
       |-> Global navigation -> Procurement Schedule
       |-> Global navigation -> Critical-Path Look-Ahead
       |-> Global navigation -> Procurement Log

Procurement Log
  -> Add, edit, delete, CSV import, or JSON restore
  -> Save the updated shared project
  -> Refresh Overview, Procurement Schedule, and Critical-Path Look-Ahead

Any page
  -> Global navigation -> Overview | Procurement Schedule
                         | Critical-Path Look-Ahead | Procurement Log
```

The Procurement Log is the only page that creates or changes records. The other pages read the same saved collection. Schedule and critical-path views do not infer dates, durations, dependencies, float, or critical-path membership.

## Page inputs and outputs

| Page | Inputs and dependencies | Outputs and actions |
| --- | --- | --- |
| **Procurement Log** | Shared procurement records; manual form values; CSV rows; JSON restore file; search, sort, and filter values. | Master record list; add/edit/delete actions; CSV and JSON feedback; status/date warnings; saves valid changes to browser storage. |
| **Overview** | Current saved records and the current date. Depends on the Procurement Log. | Hot-item, submittal due/overdue, and long-lead summaries; next-14-calendar-day submittal look-ahead; critical-path summary. Summary items link to matching log records. |
| **Procurement Schedule** | Current saved records and the next three calendar months. Uses entered procurement milestone dates. Depends on the Procurement Log. | Timeline markers for order, architect-approval, and on-site dates; weekends remain visible but are visually compressed. |
| **Critical-Path Look-Ahead** | Current saved records filtered by the user-entered critical-path flag of Yes, plus the next three calendar months. Depends on the Procurement Log. | Timeline of manually flagged records with their relevant dates and statuses. |

## Shared record contract

Use the fields and allowed values defined in the spec's **Procurement records**, **Inputs**, and **Data entry, saving, and CSV** sections. In brief:

- Required: unique schedule ID, material name, lead time in calendar months, submittal status, procurement status, and critical-path Yes/No.
- Optional: construction phase, milestone dates, and notes.
- Dates use `YYYY-MM-DD`; status values must match the spec.
- Long-lead, hot, due/overdue, and delivery-overdue indicators are derived from saved record values as defined in **Calculations**. They are never stored as user-entered schedule facts.

## Build dependencies

1. Define the shared record fields and status values before implementing forms or CSV handling.
2. Load or initialize the project and implement browser persistence before relying on data across pages.
3. Implement Procurement Log changes and import/restore as writes to the same shared collection.
4. Build Overview and both schedule pages as views of that collection; every valid log change must refresh relevant outputs.
5. Route Overview links back to the matching records in the Procurement Log.

## Acceptance-check mapping

- **Record create/edit and reload:** Procurement Log is the write path; Overview and relevant schedules are dependent read views.
- **Critical-path flag:** the manually set Yes value drives the hot indicator and Critical-Path Look-Ahead; no float or path calculation is added.
- **Due/overdue indicators:** Overview uses the submit-by date and the status exclusions in the spec; delivery overdue uses planned on-site date and blank actual on-site date.
- **CSV import/export:** CSV writes to and reads from the shared record collection; invalid and duplicate rows are reported before confirmation.
- **JSON backup/restore:** restore replaces the saved project data and refreshes the same views.

## Phase 1 completion gate

The planning deliverable is ready for review. Phase 1 is complete when Ethan and Landon confirm this navigation/data-flow plan and the nine-phase sequence in the spec. Record any agreed changes in the spec before Phase 2 starts.
