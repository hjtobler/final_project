# Beta CSV data

All records in these files are fictional and intended for class-project testing.

- `beta_procurement.csv` contains 12 importable sample records using the exact CSV columns from `spec.md`. It covers every allowed submittal and procurement status, both critical-path values, short and long lead times, optional blanks, and past, current, and future dates.
- `invalid_required_fields.csv` has rows with missing required values or a negative lead time.
- `invalid_statuses.csv` has unsupported submittal and procurement statuses.
- `invalid_dates.csv` has malformed and impossible calendar dates.
- `duplicate_schedule_ids.csv` includes an ID already used in the beta data and IDs repeated within the fixture.
- `malformed_csv.csv` includes inconsistent column counts and an unclosed quoted field.

Import the valid file by itself. Use each invalid fixture separately when checking row-level import validation; the duplicate fixture is intentionally expected to conflict with the valid beta data.
