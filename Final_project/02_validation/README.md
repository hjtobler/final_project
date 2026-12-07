# Validation

Store hand calculations and test cases in this folder.

## Web app implementation checks — 2026-12-05

Validated the static app in a desktop browser at `http://127.0.0.1:4173/`.

- Checked overview, procurement log, schedule, and critical-path views; search, status/date filters, sorting, summary links, timeline markers, and warning counts.
- Added, edited, and deleted records; confirmed browser-local changes persist after reload. The form rejected a duplicate schedule ID and an impossible `M/D/YYYY` date.
- Imported the 75-row procurement fixture and a 250-row generated CSV. All 337 records (12 seeded + 75 fixture + 250 generated) rendered; quoted notes containing commas were preserved.
- Confirmed invalid required-field, status, date, and duplicate-ID fixtures report rejected rows; malformed CSV and non-CSV files were blocked.
- Invoked CSV export/template and JSON backup actions. Malformed JSON was rejected without replacing the project; a valid backup restored and persisted after reload.
- Confirmed the due/overdue summary filter includes both categories, including a due-today record, and checked a desktop screenshot. No JavaScript page errors were reported.
- Removed temporary test records and restored the browser project to the 12 seeded sample records.

## Hot cost item regression checks — 2026-12-05

- Confirmed the overview distinguishes hot cost items from critical-path records; the sample project showed 4 hot cost items and 5 critical-path records. The separate log filters returned 4 and 5 records, respectively.
- Tested fixed-date boundaries: 7 days for lead times over one month, 4 days for one month or less, and exclusion just outside each window. Overdue incomplete milestones and due incomplete milestones on critical-path records qualified; completed milestones and non-critical-path records did not.
- Verified order-by dates derived from planned on-site dates for whole and fractional lead times, plus incomplete versus completed on-site milestones.
- Created, edited, reloaded, and deleted a temporary procurement record; its hot status updated when its submittal became complete.
- Imported 250 generated valid rows in an isolated browser origin; all 262 records rendered and persisted after reload. Cleared the isolated test project and confirmed the 12 seeded records returned.
- Checked CSV validation for valid data, missing required values, invalid dates/statuses, duplicate IDs, and malformed CSV; invalid cases were rejected.

## Focused regression checks — 2026-12-07

- Verified stored-record validation rejects missing, null, empty, whitespace-only, negative, and nonnumeric lead times while accepting zero and valid numeric values.
- Checked fractional order-by calculations at month ends: March 31, 2026 minus half a month is March 17, 2026; March 31, 2024 minus half a month is March 16, 2024; subtracting 1.5 months from March 31, 2026 is February 12, 2026.
- Loaded the app in the browser and confirmed its sample project rendered without a page-load failure.
