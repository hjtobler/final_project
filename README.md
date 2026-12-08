# Procurement Overview

Procurement Overview is a browser app for general-contractor project engineers and project managers. It tracks submittals, procurement status, lead times, and material delivery in one project log, with overview summaries and schedule views.

## Run the app

Install Node.js, then from this repository folder run:

```powershell
npm start
```

Open <http://127.0.0.1:4173>. The app saves records in the browser on the current device. No packages need to be installed for the app itself. To run the browser checks, run `npm install` and `npm run test:e2e` in a second terminal while the app is running.

The app is also intended for GitHub Pages at <https://hjtobler.github.io/final_project/> when Pages is configured to publish the repository root.

## Use the app

- Review hot cost items, upcoming submittals, long-lead materials, and critical-path items on **Overview**.
- Use the procurement schedule and critical-path look-ahead to see recorded milestone dates.
- Search, filter, sort, add, edit, and delete records in **Procurement log**.
- Import and export CSV files, download a template, and save or restore a JSON project backup from **More project actions**.
- Start with the included sample records. Use the fictional CSV datasets in `01_data/` to explore imports.

### Screenshots

![Procurement overview](03_output/overview.png)

![Three-month procurement schedule](03_output/procurement-schedule.png)

## Repository map

| Location | Contents |
| --- | --- |
| `index.html`, `app.js`, `styles.css` | Web app entry point, behavior, and styling |
| `spec.md` | Product requirements and validation plan |
| `00_planning/` | Navigation and data-flow plan |
| `01_data/` | Fictional valid and invalid CSV test datasets |
| `02_validation/` | Acceptance, regression, capacity, and browser-runner results |
| `03_output/` | Screenshots and exported review artifacts |
| `prompt-logs/` | Individual team member prompt logs |
| `tests/` | Playwright browser checks |

## Team contributions

The project history and phase plan credit the team as follows:

- **Jack (hjtobler):** helped choose the project, set up the repository and GitHub, planned the build, and led procurement-log integration and visual polish.
- **Landon (LandonC-26):** wrote the initial specification outline, prepared beta and invalid CSV fixtures, implemented CSV/backup workflows, and led acceptance testing and refinement.
- **Ethan (ethan-tid):** elaborated the specification, built the app foundation and overview/schedule features, and handled final review and submission preparation.

## Data and references

All records in `01_data/` are fictional classroom data. The sample dates and lead times are illustrative, not approved project schedules or vendor quotations. Background references listed in the dataset documentation include the [AIA A201-2017 contract preview](https://lp.aiacontracts.com/hubfs/Preview_A201-2017.pdf), the [USACE Construction Quality Management guide](https://www.swf.usace.army.mil/portals/47/docs/cqm/guide/module_5.pdf), and a [procurement scheduling guide](https://www.skylandbuilding.com/construction-procurement-schedule/).

## Scope

This is a desktop-browser classroom demonstration. It stores data only in the current browser on the current device; it does not provide accounts, shared live editing, cross-device synchronization, or automatic critical-path calculations.
