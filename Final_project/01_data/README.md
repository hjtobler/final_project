# CSV data

All records in these files are fictional and intended for class-project testing.

- `beta_procurement.csv` contains 12 importable sample records using the exact CSV columns from `spec.md`. It covers every allowed submittal and procurement status, both critical-path values, short and long lead times, optional blanks, and past, current, and future dates.
- `procurement.csv` is a separate expanded dataset with 75 fictional procurement records for a residential apartment build. It uses the same documented columns and `APT-001` through `APT-075` schedule IDs.
- Valid date values in both sample datasets use `M/D/YYYY`, matching the app and CSV format in `spec.md`.
- `invalid_required_fields.csv` has rows with missing required values or a negative lead time.
- `invalid_statuses.csv` has unsupported submittal and procurement statuses.
- `invalid_dates.csv` has malformed and impossible calendar dates.
- `duplicate_schedule_ids.csv` includes IDs already used in both valid datasets and IDs repeated within the fixture.
- `malformed_csv.csv` includes inconsistent column counts and an unclosed quoted field.

Import either valid dataset independently. Use each invalid fixture separately when checking row-level import validation; the duplicate fixture intentionally conflicts with both valid datasets.

## Date assumptions and research

These are illustrative classroom dates, not a real project's approved schedule or vendor quotations. [AIA A201-2017 §3.10.2](https://lp.aiacontracts.com/hubfs/Preview_A201-2017.pdf) calls for the submittal schedule to coordinate with the construction schedule and allow the architect reasonable review time; it does not set one universal review duration. The [USACE CQM guide, Module 5](https://www.swf.usace.army.mil/portals/47/docs/cqm/guide/module_5.pdf) likewise says submittals must allow time for review, approval, procurement, and delivery before the work is needed. A [procurement scheduling guide](https://www.skylandbuilding.com/construction-procurement-schedule/) recommends planning backward from the required-on-site date and confirming how each supplier defines its lead time.

The populated milestones follow this order: obtain-by date, submit-by date, actual submission, architect approval, order, and planned on-site date. Actual submissions are not earlier than obtain-by dates; actual orders follow recorded approvals; actual delivery can precede the planned date when it arrives early. Where both order and planned on-site dates are present, the sample lead time is aligned to that interval. Real project dates and lead times must be confirmed against the contract schedule, review durations, and supplier commitments.
