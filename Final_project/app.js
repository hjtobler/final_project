"use strict";

const STORAGE_KEY = "procurement-overview-project-v1";
const BACKUP_FORMAT = "procurement-overview-backup";
const CSV_HEADERS = [
  "schedule_id",
  "material_name",
  "construction_phase",
  "lead_time_months",
  "submittal_status",
  "submittal_obtain_by_date",
  "submittal_due_date",
  "submittal_submitted_date",
  "procurement_status",
  "order_date",
  "architect_approval_date",
  "planned_on_site_date",
  "actual_on_site_date",
  "critical_path",
  "notes"
];
const SUBMITTAL_STATUSES = [
  "Not started",
  "In progress",
  "Submitted",
  "Approved",
  "Revise and resubmit",
  "Not required"
];
const PROCUREMENT_STATUSES = ["Not ordered", "Ordered", "In transit", "On site"];
const DATE_FIELDS = [
  "submittal_obtain_by_date",
  "submittal_due_date",
  "submittal_submitted_date",
  "order_date",
  "architect_approval_date",
  "planned_on_site_date",
  "actual_on_site_date"
];
const DATE_LABELS = {
  submittal_obtain_by_date: "Submittal obtain-by date",
  submittal_due_date: "Submittal due date",
  submittal_submitted_date: "Actual submitted date",
  order_date: "Actual order date",
  architect_approval_date: "Actual architect approval date",
  planned_on_site_date: "Planned on-site date",
  actual_on_site_date: "Actual on-site date"
};
const SUBMITTAL_COMPLETE = new Set(["Submitted", "Approved", "Not required"]);
const ACTIVE_SUBMITTAL_STATUSES = new Set(["In progress", "Submitted", "Approved", "Revise and resubmit"]);
const SAMPLE_CSV = `schedule_id,material_name,construction_phase,lead_time_months,submittal_status,submittal_obtain_by_date,submittal_due_date,submittal_submitted_date,procurement_status,order_date,architect_approval_date,planned_on_site_date,actual_on_site_date,critical_path,notes
BETA-001,Main Switchgear,Electrical rough-in,5.5,In progress,12/8/2026,12/18/2026,,Not ordered,,,,,Yes,Long-lead item with upcoming submittal milestones.
BETA-002,Air Handling Unit,Mechanical rough-in,6,Approved,5/4/2026,5/20/2026,5/18/2026,Ordered,6/10/2026,6/9/2026,12/10/2026,,Yes,Six-month lead; order followed architect approval.
BETA-003,Curtain Wall System,Building enclosure,6,Approved,5/1/2026,5/15/2026,5/13/2026,In transit,6/8/2026,6/5/2026,12/8/2026,,Yes,Approved before order; six-month delivery is due this month.
BETA-004,Concrete Reinforcing Steel,Structure,2,Not started,12/10/2026,12/17/2026,,Not ordered,,,3/17/2027,,No,Two-month forecast assumes approval and order by January 17; no order placed yet.
BETA-005,Standby Generator,Electrical,3.5,Approved,2/2/2026,2/16/2026,2/13/2026,On site,3/4/2026,3/2/2026,6/19/2026,6/18/2026,Yes,Actual delivery arrived one day before the planned date.
BETA-006,Fire Doors and Frames,,0.5,Not required,,,,Ordered,11/30/2026,,12/14/2026,,No,Optional construction phase; two-week order-to-site forecast.
BETA-007,Elevator Package,Vertical transportation,7,Revise and resubmit,8/3/2026,8/17/2026,8/14/2026,Not ordered,,,,,Yes,Procurement is on hold pending an approved resubmittal.
BETA-008,Plumbing Fixtures,Plumbing,1.25,In progress,11/24/2026,12/2/2026,,Not ordered,,,,,No,Past submit-by date for overdue-submittal testing.
BETA-009,Roofing Membrane,Rooftop,2.25,Submitted,11/16/2026,11/30/2026,11/25/2026,Not ordered,,,2/18/2027,,No,Forecast assumes approval and order by December 10; order is not yet placed.
BETA-010,Fire Alarm Devices,Electrical,3,Approved,7/1/2026,7/15/2026,7/13/2026,Ordered,8/4/2026,8/3/2026,11/4/2026,,No,Three-month planned delivery date passed; actual arrival is not recorded.
BETA-011,Acoustic Ceiling Tile,Interior finishes,1,Approved,10/1/2026,10/15/2026,10/13/2026,In transit,11/14/2026,10/27/2026,12/14/2026,,No,One-month transit period starts after submittal approval.
BETA-012,Structural Steel Connections,Structure,3,Approved,6/1/2026,6/15/2026,6/12/2026,On site,7/1/2026,6/29/2026,10/1/2026,9/29/2026,No,Actual delivery arrived two days before the planned date.`;

const state = {
  view: "overview",
  records: [],
  logFilter: "all",
  statusFilter: "all",
  query: "",
  sortKey: "schedule_id",
  sortDirection: 1,
  editingId: null,
  pendingImport: null,
  bootError: "",
  saveError: ""
};

const pageContent = document.getElementById("page-content");
const recordDialog = document.getElementById("record-dialog");
const recordDetailsDialog = document.getElementById("record-details-dialog");
const importDialog = document.getElementById("import-dialog");
const recordForm = document.getElementById("record-form");
const toast = document.getElementById("toast");
let toastTimer;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;"
  })[character]);
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function dateToIso(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function todayIso() {
  return dateToIso(new Date());
}

function parseUsDate(value) {
  const match = String(value ?? "").trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const month = Number(match[1]);
  const day = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return dateToIso(date);
}

function parseIsoDate(value) {
  const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return dateToIso(date);
}

function isoToDate(value) {
  const valid = parseIsoDate(value);
  if (!valid) return null;
  const [year, month, day] = valid.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value) {
  const date = isoToDate(value);
  return date ? `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}` : "—";
}

function formatMonthDay(value) {
  const date = isoToDate(value);
  if (!date) return "";
  return new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(date);
}

function formatLeadTime(value) {
  const months = Number(value);
  return `${months} ${months === 1 ? "month" : "months"}`;
}

function addDays(date, amount) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() + amount);
  return result;
}

function addMonthsClamped(date, amount) {
  const monthStart = new Date(date.getFullYear(), date.getMonth() + amount, 1);
  const lastDay = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0).getDate();
  return new Date(monthStart.getFullYear(), monthStart.getMonth(), Math.min(date.getDate(), lastDay));
}

function dayNumber(iso) {
  const date = isoToDate(iso);
  if (!date) return NaN;
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

function dayDifference(fromIso, toIso) {
  return dayNumber(toIso) - dayNumber(fromIso);
}

function subtractCalendarMonths(date, amount) {
  const wholeMonths = Math.floor(amount);
  const fractionalMonth = amount - wholeMonths;
  const wholeMonthDate = addMonthsClamped(date, -wholeMonths);
  if (fractionalMonth === 0) return wholeMonthDate;

  const daysInPrecedingMonth = new Date(wholeMonthDate.getFullYear(), wholeMonthDate.getMonth(), 0).getDate();
  return addDays(wholeMonthDate, -Math.ceil(daysInPrecedingMonth * fractionalMonth));
}

function isValidStatus(value, choices) {
  return choices.includes(String(value ?? "").trim());
}

function normalizeId(value) {
  return String(value ?? "").trim().toLocaleUpperCase();
}

function showToast(message, type = "success") {
  toast.textContent = message;
  toast.className = `toast visible${type === "error" ? " error" : ""}`;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.className = "toast";
  }, 4200);
}

function setAlert(message) {
  const alert = document.getElementById("app-alert");
  if (!message) {
    alert.hidden = true;
    alert.textContent = "";
    return;
  }
  alert.hidden = false;
  alert.textContent = message;
}

function setSaveStatus(text, isError = false) {
  const element = document.getElementById("save-status");
  element.textContent = text;
  element.style.color = isError ? "#ffd0ca" : "";
}

function saveProject(announce = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      records: state.records
    }));
    state.saveError = "";
    setSaveStatus("Saved in this browser");
    setAlert(state.bootError);
    if (announce) showToast("Project saved in this browser.");
    return true;
  } catch (error) {
    state.saveError = `Could not save this project in browser storage: ${error.message}`;
    setSaveStatus("Save failed", true);
    setAlert(state.saveError);
    if (announce) showToast(state.saveError, "error");
    return false;
  }
}

function readCsvRows(text) {
  const source = String(text ?? "").replace(/^\uFEFF/, "");
  const rows = [];
  let values = [];
  let field = "";
  let inQuotes = false;
  let afterQuote = false;
  let line = 1;
  let rowLine = 1;
  let fieldStarted = false;

  function pushField() {
    values.push(field);
    field = "";
    fieldStarted = false;
    afterQuote = false;
  }

  function pushRow() {
    pushField();
    if (!(values.length === 1 && values[0] === "")) rows.push({ values, line: rowLine });
    values = [];
    rowLine = line + 1;
  }

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];
    if (inQuotes) {
      if (character === "\"") {
        if (source[index + 1] === "\"") {
          field += "\"";
          index += 1;
        } else {
          inQuotes = false;
          afterQuote = true;
        }
      } else if (character === "\r" || character === "\n") {
        if (character === "\r" && source[index + 1] === "\n") index += 1;
        field += "\n";
        line += 1;
      } else {
        field += character;
      }
      continue;
    }

    if (afterQuote) {
      if (character === ",") {
        pushField();
      } else if (character === "\r" || character === "\n") {
        pushRow();
        if (character === "\r" && source[index + 1] === "\n") index += 1;
        line += 1;
        rowLine = line;
      } else if (character === " " || character === "\t") {
        continue;
      } else {
        return { rows: [], error: `Unexpected character after a quoted field on line ${line}.` };
      }
      continue;
    }

    if (character === "\"") {
      if (fieldStarted || field.length > 0) {
        return { rows: [], error: `Quote inside an unquoted field on line ${line}.` };
      }
      inQuotes = true;
      fieldStarted = true;
    } else if (character === ",") {
      pushField();
    } else if (character === "\r" || character === "\n") {
      pushRow();
      if (character === "\r" && source[index + 1] === "\n") index += 1;
      line += 1;
      rowLine = line;
    } else {
      field += character;
      fieldStarted = true;
    }
  }

  if (inQuotes) return { rows: [], error: `Unclosed quoted field beginning on line ${rowLine}.` };
  if (field.length > 0 || values.length > 0 || fieldStarted || afterQuote) pushRow();
  return { rows, error: "" };
}

function csvRowToRecord(row) {
  const raw = {};
  CSV_HEADERS.forEach((header, index) => {
    raw[header] = String(row[index] ?? "").trim();
  });
  const errors = [];
  if (!raw.schedule_id) errors.push("Schedule ID is required.");
  if (!raw.material_name) errors.push("Material name is required.");
  if (!raw.lead_time_months) {
    errors.push("Lead time is required.");
  } else if (!Number.isFinite(Number(raw.lead_time_months)) || Number(raw.lead_time_months) < 0) {
    errors.push("Lead time must be a nonnegative number of calendar months.");
  }
  if (!isValidStatus(raw.submittal_status, SUBMITTAL_STATUSES)) errors.push("Submittal status is missing or unsupported.");
  if (!isValidStatus(raw.procurement_status, PROCUREMENT_STATUSES)) errors.push("Procurement status is missing or unsupported.");
  if (!["Yes", "No"].includes(raw.critical_path)) errors.push("Critical path must be Yes or No.");

  const parsedDates = {};
  for (const fieldName of DATE_FIELDS) {
    const rawDate = raw[fieldName];
    if (!rawDate) {
      parsedDates[fieldName] = "";
      continue;
    }
    const isoDate = parseUsDate(rawDate);
    if (!isoDate) errors.push(`${DATE_LABELS[fieldName]} must be a valid M/D/YYYY date.`);
    else parsedDates[fieldName] = isoDate;
  }

  if (errors.length) return { errors, record: null };
  return {
    errors,
    record: {
      schedule_id: raw.schedule_id,
      material_name: raw.material_name,
      construction_phase: raw.construction_phase,
      lead_time_months: Number(raw.lead_time_months),
      submittal_status: raw.submittal_status,
      submittal_obtain_by_date: parsedDates.submittal_obtain_by_date,
      submittal_due_date: parsedDates.submittal_due_date,
      submittal_submitted_date: parsedDates.submittal_submitted_date,
      procurement_status: raw.procurement_status,
      order_date: parsedDates.order_date,
      architect_approval_date: parsedDates.architect_approval_date,
      planned_on_site_date: parsedDates.planned_on_site_date,
      actual_on_site_date: parsedDates.actual_on_site_date,
      critical_path: raw.critical_path,
      notes: raw.notes
    }
  };
}

function validateStoredRecord(record) {
  const errors = [];
  if (!record || typeof record !== "object" || Array.isArray(record)) return ["Record must be an object."];
  if (!String(record.schedule_id ?? "").trim()) errors.push("Schedule ID is required.");
  if (!String(record.material_name ?? "").trim()) errors.push("Material name is required.");
  const leadTime = record.lead_time_months;
  const hasLeadTime = typeof leadTime === "number" || (typeof leadTime === "string" && leadTime.trim() !== "");
  if (!hasLeadTime || !Number.isFinite(Number(leadTime)) || Number(leadTime) < 0) {
    errors.push("Lead time must be a nonnegative number of calendar months.");
  }
  if (!isValidStatus(record.submittal_status, SUBMITTAL_STATUSES)) errors.push("Submittal status is missing or unsupported.");
  if (!isValidStatus(record.procurement_status, PROCUREMENT_STATUSES)) errors.push("Procurement status is missing or unsupported.");
  if (!["Yes", "No"].includes(record.critical_path)) errors.push("Critical path must be Yes or No.");
  for (const fieldName of DATE_FIELDS) {
    const value = record[fieldName] ?? "";
    if (value && !parseIsoDate(value)) errors.push(`${DATE_LABELS[fieldName]} must be a valid stored date.`);
  }
  return errors;
}

function loadProject() {
  let saved;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (error) {
    state.bootError = `Browser storage could not be read: ${error.message}`;
    state.records = sampleRecords();
    setSaveStatus("Storage unavailable", true);
    return;
  }

  if (saved !== null) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.version !== 1 || !Array.isArray(parsed.records)) {
        throw new Error("Saved project has an unsupported format.");
      }
      const errors = [];
      const ids = new Set();
      parsed.records.forEach((record, index) => {
        const rowErrors = validateStoredRecord(record);
        const id = normalizeId(record?.schedule_id);
        if (id && ids.has(id)) rowErrors.push("Schedule ID is duplicated.");
        if (id) ids.add(id);
        if (rowErrors.length) errors.push(`Record ${index + 1}: ${rowErrors.join(" ")}`);
      });
      if (errors.length) throw new Error(errors.join(" "));
      state.records = parsed.records;
      setSaveStatus("Saved in this browser");
      return;
    } catch (error) {
      state.records = [];
      state.bootError = `Saved project could not be loaded: ${error.message} Restore a valid JSON backup to continue.`;
      setSaveStatus("Saved project needs repair", true);
      return;
    }
  }

  state.records = sampleRecords();
  saveProject(false);
}

function sampleRecords() {
  const parsed = readCsvRows(SAMPLE_CSV);
  if (parsed.error || parsed.rows.length < 2) {
    state.bootError = "Built-in sample records could not be loaded.";
    return [];
  }
  const sample = parsed.rows.slice(1).map(row => csvRowToRecord(row.values));
  const invalid = sample.find(result => result.errors.length);
  if (invalid) {
    state.bootError = `Built-in sample record is invalid: ${invalid.errors.join(" ")}`;
    return [];
  }
  return sample.map(result => result.record);
}

function submittalTiming(record, referenceDate = todayIso()) {
  if (!record.submittal_due_date || SUBMITTAL_COMPLETE.has(record.submittal_status)) return "";
  const difference = dayDifference(referenceDate, record.submittal_due_date);
  if (difference < 0) return "overdue";
  if (difference === 0) return "due";
  return "";
}

function deliveryOverdue(record, referenceDate = todayIso()) {
  return Boolean(record.planned_on_site_date &&
    record.planned_on_site_date < referenceDate &&
    !record.actual_on_site_date);
}

function isLongLead(record) {
  return Number(record.lead_time_months) > 2;
}

function orderByDate(record) {
  const plannedDate = isoToDate(record.planned_on_site_date);
  const leadTime = Number(record.lead_time_months);
  if (!plannedDate || String(record.lead_time_months ?? "").trim() === "" ||
    !Number.isFinite(leadTime) || leadTime < 0) return "";
  return dateToIso(subtractCalendarMonths(plannedDate, leadTime));
}

function hotCostMilestones(record, referenceDate = todayIso()) {
  const leadTime = Number(record.lead_time_months);
  if (record.critical_path !== "Yes" || !isoToDate(referenceDate) ||
    String(record.lead_time_months ?? "").trim() === "" ||
    !Number.isFinite(leadTime) || leadTime < 0) return [];

  const windowDays = leadTime > 1 ? 7 : 4;
  const milestones = [];
  const addIfApproaching = (date, label, incomplete) => {
    if (!incomplete || !isoToDate(date)) return;
    if (dayDifference(referenceDate, date) <= windowDays) milestones.push({ date, label });
  };
  const submittalIncomplete = !SUBMITTAL_COMPLETE.has(record.submittal_status);

  addIfApproaching(record.submittal_obtain_by_date, "Submittal obtain-by", submittalIncomplete);
  addIfApproaching(record.submittal_due_date, "Submittal due", submittalIncomplete);
  addIfApproaching(
    orderByDate(record),
    "Order by",
    record.procurement_status === "Not ordered" && !record.order_date
  );
  addIfApproaching(
    record.planned_on_site_date,
    "Planned on site",
    record.procurement_status !== "On site" && !record.actual_on_site_date
  );

  return milestones;
}

function isHotCostItem(record, referenceDate = todayIso()) {
  return hotCostMilestones(record, referenceDate).length > 0;
}

function recordWarnings(record) {
  const warnings = [];
  if (["Submitted", "Approved"].includes(record.submittal_status) && !record.submittal_submitted_date) {
    warnings.push("Submittal status indicates submission, but the actual submitted date is blank.");
  }
  if (record.submittal_status === "Approved" && !record.architect_approval_date) {
    warnings.push("Submittal status is Approved, but the actual architect approval date is blank.");
  }
  if (record.submittal_status === "Not started" && record.submittal_submitted_date) {
    warnings.push("Submittal has an actual submitted date, but its status is Not started.");
  }
  if (record.procurement_status === "Not ordered" && record.order_date) {
    warnings.push("Procurement status is Not ordered, but an actual order date is present.");
  }
  if (["Ordered", "In transit", "On site"].includes(record.procurement_status) && !record.order_date) {
    warnings.push(`Procurement status is ${record.procurement_status}, but the actual order date is blank.`);
  }
  if (record.procurement_status === "On site" && !record.actual_on_site_date) {
    warnings.push("Procurement status is On site, but the actual on-site date is blank.");
  }
  if (record.actual_on_site_date && record.procurement_status !== "On site") {
    warnings.push("An actual on-site date is present, but procurement status is not On site.");
  }
  return warnings;
}

function getNextProcessStep(record) {
  const submittalStatus = record.submittal_status;
  if (submittalStatus === "Not started") {
    const targetDate = record.submittal_obtain_by_date || record.submittal_due_date;
    return {
      label: "Prepare submittal",
      dueLabel: targetDate
        ? `${record.submittal_obtain_by_date ? "Obtain by" : "Submit by"}: ${formatDate(targetDate)}`
        : "No submittal target date recorded",
      date: targetDate,
      complete: false
    };
  }
  if (submittalStatus === "In progress" || submittalStatus === "Revise and resubmit") {
    const targetDate = record.submittal_due_date || record.submittal_obtain_by_date;
    return {
      label: submittalStatus === "In progress" ? "Submit submittal" : "Resubmit revised submittal",
      dueLabel: targetDate
        ? `${record.submittal_due_date ? "Submit by" : "Obtain by"}: ${formatDate(targetDate)}`
        : "No submittal target date recorded",
      date: targetDate,
      complete: false
    };
  }
  if (submittalStatus === "Submitted") {
    return {
      label: "Await architect approval",
      dueLabel: "No architect-approval target date recorded",
      date: "",
      complete: false
    };
  }

  if (record.procurement_status === "Not ordered") {
    const targetDate = orderByDate(record);
    return {
      label: "Place order",
      dueLabel: targetDate
        ? `Calculated order-by: ${formatDate(targetDate)}`
        : "No order-by target available; enter a planned on-site date",
      date: targetDate,
      complete: false
    };
  }
  if (record.procurement_status === "Ordered") {
    return {
      label: "Track shipment",
      dueLabel: record.planned_on_site_date
        ? `Planned on-site: ${formatDate(record.planned_on_site_date)}`
        : "No planned on-site date recorded",
      date: record.planned_on_site_date,
      complete: false
    };
  }
  if (record.procurement_status === "In transit") {
    return {
      label: "Receive delivery",
      dueLabel: record.planned_on_site_date
        ? `Planned on-site: ${formatDate(record.planned_on_site_date)}`
        : "No planned on-site date recorded",
      date: record.planned_on_site_date,
      complete: false
    };
  }

  return {
    label: "Procurement complete",
    dueLabel: record.actual_on_site_date
      ? `Actual on-site: ${formatDate(record.actual_on_site_date)}`
      : record.planned_on_site_date
        ? `Planned on-site: ${formatDate(record.planned_on_site_date)}; actual date missing`
        : "Actual on-site date not recorded",
    date: record.actual_on_site_date || "",
    complete: true
  };
}

function getProcessStages(record) {
  const submittalStatus = record.submittal_status;
  const submittalSkipped = submittalStatus === "Not required";
  const submittalComplete = ["Submitted", "Approved"].includes(submittalStatus);
  const approvalComplete = submittalStatus === "Approved";
  const approvalCurrent = submittalStatus === "Submitted";
  const orderComplete = record.procurement_status !== "Not ordered";
  const deliveryComplete = record.procurement_status === "On site";
  const deliveryCurrent = record.procurement_status === "In transit";
  const orderTarget = orderByDate(record);

  return [
    {
      label: "Submittal",
      status: submittalStatus,
      state: submittalSkipped ? "skipped" : submittalComplete ? "complete" : "current",
      date: record.submittal_submitted_date
        ? `Submitted: ${formatDate(record.submittal_submitted_date)}`
        : record.submittal_obtain_by_date || record.submittal_due_date
          ? `Target: ${formatDate(record.submittal_obtain_by_date || record.submittal_due_date)}`
          : "No target or actual date recorded"
    },
    {
      label: "Architect approval",
      status: approvalComplete ? "Approved" : approvalCurrent ? "Awaiting approval" : submittalSkipped ? "Not required" : "Pending",
      state: submittalSkipped ? "skipped" : approvalComplete ? "complete" : approvalCurrent ? "current" : "pending",
      date: record.architect_approval_date
        ? `Actual approval: ${formatDate(record.architect_approval_date)}`
        : submittalSkipped
          ? "Not required"
          : "No approval target date recorded"
    },
    {
      label: "Order",
      status: record.procurement_status === "Not ordered" ? "Not ordered" : record.procurement_status,
      state: orderComplete ? "complete" : "current",
      date: record.order_date
        ? `Actual order: ${formatDate(record.order_date)}`
        : orderTarget
          ? `Calculated order-by: ${formatDate(orderTarget)}`
          : "No order date or target recorded"
    },
    {
      label: "Delivery",
      status: deliveryComplete ? "On site" : deliveryCurrent ? "In transit" : record.procurement_status === "Ordered" ? "Awaiting shipment" : "Pending",
      state: deliveryComplete ? "complete" : deliveryCurrent ? "current" : "pending",
      date: record.actual_on_site_date
        ? `Actual on-site: ${formatDate(record.actual_on_site_date)}`
        : record.planned_on_site_date
          ? `Planned on-site: ${formatDate(record.planned_on_site_date)}`
          : "No target or actual date recorded"
    }
  ];
}

function statusClass(value) {
  if (["Approved", "On site"].includes(value)) return "green";
  if (["In progress", "Ordered"].includes(value)) return "blue";
  if (["Submitted", "In transit"].includes(value)) return "purple";
  if (["Revise and resubmit"].includes(value)) return "red";
  return "";
}

function currentRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return { start, end: addMonthsClamped(start, 3) };
}

function isWithinRange(iso, range) {
  const date = isoToDate(iso);
  return Boolean(date && date >= range.start && date < range.end);
}

function navigateToLog(filter = "all", recordId = "") {
  state.view = "log";
  state.logFilter = filter;
  state.statusFilter = "all";
  state.query = recordId;
  render();
}

function setPage(view) {
  state.view = view;
  if (view === "log") {
    state.logFilter = "all";
    state.query = "";
    state.statusFilter = "all";
  }
  render();
}

function render() {
  const pages = {
    overview: ["Overview", "A clear view of procurement status and upcoming submittals."],
    schedule: ["Procurement schedule", "Procurement milestones across the next three calendar months."],
    critical: ["Critical-path look-ahead", "Items manually marked as critical path and their upcoming milestones."],
    log: ["Procurement log", "The source of truth for project procurement records."]
  };
  const [title, subtitle] = pages[state.view] || pages.overview;
  document.getElementById("page-title").textContent = title;
  document.getElementById("page-subtitle").textContent = subtitle;
  document.querySelectorAll("[data-view]").forEach(button => {
    button.classList.toggle("active", button.dataset.view === state.view);
    if (button.matches("button")) button.setAttribute("aria-current", button.dataset.view === state.view ? "page" : "false");
  });
  setAlert(state.saveError || state.bootError);
  if (state.view === "overview") pageContent.innerHTML = renderOverview();
  else if (state.view === "schedule") pageContent.innerHTML = renderSchedule();
  else if (state.view === "critical") pageContent.innerHTML = renderCritical();
  else pageContent.innerHTML = renderLog();
  if (state.view === "log") renderLogTable();
}

function metricCard(title, value, detail, icon, tone, filter) {
  return `<button type="button" class="metric-card ${tone}" data-action="apply-filter" data-filter="${filter}">
    <span class="metric-label">${escapeHtml(title)}<span class="metric-icon" aria-hidden="true">${icon}</span></span>
    <span class="metric-value">${escapeHtml(value)}</span>
    <span class="metric-foot">${escapeHtml(detail)}</span>
  </button>`;
}

function renderOverview() {
  const records = state.records;
  const today = todayIso();
  const hot = records.filter(record => isHotCostItem(record, today));
  const critical = records.filter(record => record.critical_path === "Yes");
  const longLead = records.filter(isLongLead);
  const focusItems = records.map(record => ({
    record,
    nextStep: getNextProcessStep(record),
    hot: isHotCostItem(record, today),
    critical: record.critical_path === "Yes"
  })).filter(item => !item.nextStep.complete)
    .sort((left, right) => {
      if (!left.nextStep.date && right.nextStep.date) return 1;
      if (left.nextStep.date && !right.nextStep.date) return -1;
      if (left.nextStep.date && right.nextStep.date) {
        const dateOrder = left.nextStep.date.localeCompare(right.nextStep.date);
        if (dateOrder) return dateOrder;
      }
      return Number(right.hot) - Number(left.hot) ||
        Number(right.critical) - Number(left.critical) ||
        left.record.schedule_id.localeCompare(right.record.schedule_id);
    });
  const due = records.filter(record => submittalTiming(record, today) === "due");
  const overdue = records.filter(record => submittalTiming(record, today) === "overdue");
  const upcoming = [];
  const lookaheadEnd = dateToIso(addDays(isoToDate(today), 14));
  for (const record of records) {
    if (SUBMITTAL_COMPLETE.has(record.submittal_status)) continue;
    for (const [fieldName, label] of [
      ["submittal_obtain_by_date", "Obtain by"],
      ["submittal_due_date", "Submit by"]
    ]) {
      const date = record[fieldName];
      if (date && date >= today && date < lookaheadEnd) {
        upcoming.push({ record, date, label });
      }
    }
  }
  upcoming.sort((a, b) => a.date.localeCompare(b.date) || a.record.schedule_id.localeCompare(b.record.schedule_id));
  const warnings = records
    .map(record => ({ record, warnings: recordWarnings(record) }))
    .filter(item => item.warnings.length);

  const upcomingMarkup = upcoming.length
    ? upcoming.slice(0, 8).map(item => `<div class="lookahead-item">
        <span class="date-pill">${escapeHtml(formatMonthDay(item.date))}</span>
        <span class="lookahead-name">
          <button type="button" data-action="open-record" data-id="${escapeHtml(item.record.schedule_id)}">${escapeHtml(item.record.material_name)}</button>
          <small>${escapeHtml(item.record.schedule_id)} · ${escapeHtml(item.record.construction_phase || "No phase assigned")}</small>
        </span>
        <span class="event-type">${escapeHtml(item.label)}</span>
      </div>`).join("")
    : `<div class="empty-state"><strong>No submittals in the look-ahead</strong>Dates within the next 14 calendar days will appear here.</div>`;

  const hotMarkup = hot.length
    ? hot.slice(0, 6).map(record => `<div class="critical-item">
        <span class="critical-name">
          <button type="button" data-action="open-record" data-id="${escapeHtml(record.schedule_id)}">${escapeHtml(record.material_name)}</button>
          <small>${escapeHtml(record.schedule_id)} · ${hotCostMilestones(record, today).map(milestone => `${milestone.label}: ${formatMonthDay(milestone.date)}`).join(", ")}</small>
        </span>
        <span class="pill red">Hot cost</span>
      </div>`).join("")
    : `<div class="empty-state"><strong>No hot cost items</strong>Critical-path items appear here when an unfinished milestone is due soon.</div>`;

  const focusMarkup = focusItems.length
    ? focusItems.slice(0, 5).map(item => {
      const daysUntil = item.nextStep.date ? dayDifference(today, item.nextStep.date) : null;
      const priority = daysUntil === null
        ? { label: "Date needed", tone: "purple" }
        : daysUntil < 0
          ? { label: "Overdue", tone: "red" }
          : daysUntil === 0
            ? { label: "Due today", tone: "orange" }
            : daysUntil <= 7
              ? { label: `Due in ${daysUntil} ${daysUntil === 1 ? "day" : "days"}`, tone: "orange" }
              : { label: "Upcoming", tone: "" };
      return `<div class="critical-item focus-item">
        <span class="critical-name">
          <button type="button" data-action="open-record" data-id="${escapeHtml(item.record.schedule_id)}">${escapeHtml(item.record.material_name)}</button>
          <small>${escapeHtml(item.record.schedule_id)} · ${escapeHtml(item.nextStep.label)} · ${escapeHtml(item.nextStep.dueLabel)}</small>
        </span>
        <span class="pill ${priority.tone}">${priority.label}</span>
      </div>`;
    }).join("")
    : `<div class="empty-state"><strong>Nothing needs a next step</strong>All procurement records are marked complete.</div>`;

  const criticalMarkup = critical.length
    ? critical.slice(0, 6).map(record => `<div class="critical-item">
        <span class="critical-name">
          <button type="button" data-action="open-record" data-id="${escapeHtml(record.schedule_id)}">${escapeHtml(record.material_name)}</button>
          <small>${escapeHtml(record.schedule_id)} · ${escapeHtml(record.submittal_status)}</small>
        </span>
        <span class="pill">Critical path</span>
      </div>`).join("")
    : `<div class="empty-state"><strong>No critical-path items</strong>Mark records Yes in the procurement log to add them.</div>`;

  const warningMarkup = warnings.length
    ? warnings.slice(0, 5).map(item => `<div class="warning-item"><strong>${escapeHtml(item.record.schedule_id)}:</strong> ${escapeHtml(item.warnings[0])}</div>`).join("")
    : `<div class="empty-state"><strong>No status/date warnings</strong>Status and milestone dates look consistent.</div>`;

  return `<div class="metric-grid">
      ${metricCard("Procurement records", `${records.length}`, "records in this project", "▤", "", "all")}
      ${metricCard("Hot cost items", `${hot.length}`, "critical-path items with an incomplete milestone due within 4 or 7 days", "◆", "tone-red", "hot")}
      ${metricCard("Submittals due / overdue", `${due.length} / ${overdue.length}`, "due today / overdue", "◷", "tone-orange", "submittalDueOverdue")}
      ${metricCard("Long lead", `${longLead.length}`, "lead time over two calendar months", "↗", "tone-teal", "longLead")}
    </div>
    <div class="dashboard-grid">
      <div>
        <section class="panel">
          <div class="panel-heading">
            <div><h2>Submittal look-ahead</h2><p>Milestones in the next 14 calendar days</p></div>
            <button type="button" class="text-link" data-action="apply-filter" data-filter="dueSoon">View log</button>
          </div>
          <div class="lookahead-list">${upcomingMarkup}</div>
        </section>
        <section class="panel warning-panel">
          <div class="panel-heading">
            <div><h2>Status and date checks</h2><p>${warnings.length} ${warnings.length === 1 ? "record needs" : "records need"} review</p></div>
            <button type="button" class="text-link" data-action="apply-filter" data-filter="warnings">Review</button>
          </div>
          <div class="warning-list">${warningMarkup}</div>
        </section>
      </div>
      <section class="panel">
        <div class="panel-heading">
          <div><h2>Focus next</h2><p>Overdue steps first, then the closest target dates</p></div>
        </div>
        <div class="critical-list priority-list">${focusMarkup}</div>
        <div class="panel-heading">
          <div><h2>Hot cost items</h2><p>Critical-path records with incomplete milestones due soon</p></div>
          <button type="button" class="text-link" data-action="apply-filter" data-filter="hot">View log</button>
        </div>
        <div class="critical-list">${hotMarkup}</div>
        <div class="panel-heading panel-heading-bottom">
          <div><h2>Critical-path summary</h2><p>Manually assigned; not every critical-path item is hot</p></div>
          <button type="button" class="text-link" data-view="critical">View all</button>
        </div>
        <div class="critical-list">${criticalMarkup}</div>
        <div class="panel-heading panel-heading-bottom">
          <div><h2>Long-lead watch</h2><p>Items with lead time over two calendar months</p></div>
          <button type="button" class="text-link" data-action="apply-filter" data-filter="longLead">View</button>
        </div>
        <div class="critical-list">${longLead.length
          ? longLead.slice(0, 4).map(record => `<div class="critical-item">
              <span class="critical-name"><button type="button" data-action="open-record" data-id="${escapeHtml(record.schedule_id)}">${escapeHtml(record.material_name)}</button><small>${escapeHtml(record.schedule_id)}</small></span>
              <span class="pill orange">${escapeHtml(formatLeadTime(record.lead_time_months))}</span>
            </div>`).join("")
          : `<div class="empty-state"><strong>No long-lead records</strong>Items over two calendar months appear here.</div>`}
        </div>
      </section>
    </div>`;
}

function getMilestones(record, criticalMode = false) {
  const milestones = [];
  if (criticalMode) {
    const submittalMilestones = [
      ["submittal_obtain_by_date", "Obtain-by", "submittal"],
      ["submittal_due_date", "Submittal due", "submittal"],
      ["submittal_submitted_date", "Submitted", "actual"]
    ];
    for (const [field, label, kind] of submittalMilestones) {
      if (record[field]) milestones.push({ date: record[field], label, kind });
    }
  }
  const procurementMilestones = [
    ["order_date", "Order", "order"],
    ["architect_approval_date", "Architect approval", "approval"],
    ["planned_on_site_date", "Planned on site", "planned"],
    ["actual_on_site_date", "Actual on site", "actual"]
  ];
  for (const [field, label, kind] of procurementMilestones) {
    if (record[field]) milestones.push({ date: record[field], label, kind });
  }
  return milestones;
}

function getActiveStatusRange(record) {
  const activeSubmittal = ACTIVE_SUBMITTAL_STATUSES.has(record.submittal_status);
  const activeProcurement = ["Ordered", "In transit", "On site"].includes(record.procurement_status);
  if (!activeSubmittal && !activeProcurement) {
    return null;
  }
  const submittedSubmittal = ["Submitted", "Approved", "Revise and resubmit"].includes(record.submittal_status);
  const start = submittedSubmittal && record.submittal_submitted_date
    ? record.submittal_submitted_date
    : record.order_date;
  const end = record.actual_on_site_date || record.planned_on_site_date;
  if (!start || !end || start > end) return null;
  return { start, end };
}

function renderTimeline(records, criticalMode = false) {
  const range = currentRange();
  const dates = [];
  for (let cursor = range.start; cursor < range.end; cursor = addDays(cursor, 1)) {
    dates.push(new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate()));
  }
  const dayWidth = date => date.getDay() === 0 || date.getDay() === 6 ? 9 : 18;
  const dayWidths = dates.map(dayWidth);
  const totalWidth = dayWidths.reduce((sum, width) => sum + width, 0);
  const datePositions = new Map();
  const dateBoundaries = new Map();
  let offset = 0;
  dates.forEach((date, index) => {
    const isoDate = dateToIso(date);
    datePositions.set(isoDate, offset + dayWidths[index] / 2);
    dateBoundaries.set(isoDate, { start: offset, end: offset + dayWidths[index] });
    offset += dayWidths[index];
  });
  const todayPosition = datePositions.get(todayIso()) ?? 0;
  const months = [];
  for (const date of dates) {
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    let month = months[months.length - 1];
    if (!month || month.key !== key) {
      month = {
        key,
        label: new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(date),
        width: 0
      };
      months.push(month);
    }
    month.width += dayWidth(date);
  }

  const rows = records.map(record => {
    const allMilestones = getMilestones(record, criticalMode);
    const inRange = allMilestones.filter(milestone => isWithinRange(milestone.date, range));
    const markers = inRange.map((milestone, index) => {
      const left = datePositions.get(milestone.date);
      const lane = index % 2;
      return `<span class="timeline-marker ${escapeHtml(milestone.kind)}"
        style="left:${left}px;--lane:${lane}"
        title="${escapeHtml(`${milestone.label}: ${formatDate(milestone.date)}`)}"
        aria-label="${escapeHtml(`${milestone.label}: ${formatDate(milestone.date)}`)}"></span>`;
    }).join("");
    const activeRange = getActiveStatusRange(record);
    const visibleStart = activeRange && activeRange.start < dateToIso(range.start)
      ? dateToIso(range.start)
      : activeRange?.start;
    const visibleEnd = activeRange && activeRange.end >= dateToIso(range.end)
      ? dateToIso(addDays(range.end, -1))
      : activeRange?.end;
    const activeBand = activeRange && activeRange.start < dateToIso(range.end) &&
      activeRange.end >= dateToIso(range.start)
      ? `<span class="timeline-active-range"
          style="left:${dateBoundaries.get(visibleStart).start}px;width:${dateBoundaries.get(visibleEnd).end - dateBoundaries.get(visibleStart).start}px"
          title="Active status: ${escapeHtml(`${formatDate(activeRange.start)} to ${formatDate(activeRange.end)}`)}"
          aria-label="Active status from ${escapeHtml(formatDate(activeRange.start))} to ${escapeHtml(formatDate(activeRange.end))}"></span>`
      : "";
    const submittal = record.submittal_status;
    const procurement = record.procurement_status;
    return `<div class="timeline-row">
      <div class="timeline-label">
        <span class="timeline-label-copy">
          <button type="button" data-action="open-record" data-id="${escapeHtml(record.schedule_id)}">${escapeHtml(record.material_name)}</button>
          <small>${escapeHtml(record.schedule_id)} · ${escapeHtml(submittal)} · ${escapeHtml(procurement)}</small>
        </span>
      </div>
      <div class="timeline-track" style="width:${totalWidth}px;--today-position:${todayPosition}px">
        ${activeBand}${markers || (!activeBand ? `<span class="timeline-summary">No dated milestones in this period</span>` : "")}
      </div>
    </div>`;
  }).join("");

  const monthMarkup = months.map(month => `<span class="month-label" style="width:${month.width}px">${escapeHtml(month.label)}</span>`).join("");
  const dayMarkup = dates.map((date, index) => {
    const iso = dateToIso(date);
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    const showNumber = date.getDate() === 1 || date.getDay() === 1;
    const label = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(date);
    return `<span class="timeline-day${isWeekend ? " weekend" : ""}${date.getDay() === 1 ? " week-start" : ""}"
      style="width:${dayWidths[index]}px" title="${escapeHtml(label)}" aria-label="${escapeHtml(label)}">${showNumber ? date.getDate() : ""}</span>`;
  }).join("");

  return `<div class="panel timeline-panel">
    <div class="timeline-scroll">
      <div class="timeline-content">
        <div class="timeline-months">${monthMarkup}</div>
        <div class="timeline-days">${dayMarkup}</div>
        ${rows || `<div class="empty-state"><strong>No dated records in this period</strong>Records with milestone dates in the next three calendar months appear here.</div>`}
      </div>
    </div>
  </div>`;
}

function renderSchedule() {
  const range = currentRange();
  const rangeStart = dateToIso(range.start);
  const rangeEnd = dateToIso(range.end);
  const records = state.records.filter(record => {
    const hasVisibleMilestone = getMilestones(record).some(milestone => isWithinRange(milestone.date, range));
    const activeRange = getActiveStatusRange(record);
    const hasVisibleActiveRange = activeRange && activeRange.start < rangeEnd && activeRange.end >= rangeStart;
    return hasVisibleMilestone || hasVisibleActiveRange;
  });
  return `<div class="section-heading">
      <div><h2>Procurement milestones</h2><p>Markers use entered dates only; task durations are not calculated.</p></div>
      <span class="timeline-summary">${records.length} ${records.length === 1 ? "record" : "records"} in this period</span>
    </div>
    <div class="schedule-legend" aria-label="Milestone legend">
      <span class="legend-item"><i class="legend-dot order"></i>Order</span>
      <span class="legend-item"><i class="legend-dot approval"></i>Architect approval</span>
      <span class="legend-item"><i class="legend-dot planned"></i>Planned on site</span>
      <span class="legend-item"><i class="legend-dot actual"></i>Actual milestone</span>
      <span class="legend-item"><i class="legend-range"></i>Active status range</span>
      <span class="today-legend"><i class="today-swatch"></i>Today</span>
    </div>
    <div class="schedule-spacer"></div>
    ${renderTimeline(records)}`;
}

function renderCritical() {
  const range = currentRange();
  const records = state.records.filter(record => record.critical_path === "Yes");
  const hasUpcoming = records.filter(record => getMilestones(record, true).some(milestone => isWithinRange(milestone.date, range))).length;
  return `<div class="section-heading">
      <div><h2>Manually flagged critical-path records</h2><p>No critical-path or float calculations are performed.</p></div>
      <span class="timeline-summary">${records.length} ${records.length === 1 ? "record" : "records"} · ${hasUpcoming} with a milestone in this period</span>
    </div>
    <div class="schedule-legend" aria-label="Milestone legend">
      <span class="legend-item"><i class="legend-dot submittal"></i>Submittal milestone</span>
      <span class="legend-item"><i class="legend-dot order"></i>Order</span>
      <span class="legend-item"><i class="legend-dot approval"></i>Architect approval</span>
      <span class="legend-item"><i class="legend-dot actual"></i>Actual milestone</span>
      <span class="legend-item"><i class="legend-range"></i>Active status range</span>
      <span class="today-legend"><i class="today-swatch"></i>Today</span>
    </div>
    <div class="schedule-spacer"></div>
    ${records.length ? renderTimeline(records, true) : `<div class="panel empty-state"><strong>No records are marked critical path</strong>Set the Critical path? field to Yes in the procurement log.</div>`}`;
}

function getFilteredRecords() {
  let records = [...state.records];
  const today = todayIso();
  if (state.logFilter === "hot") records = records.filter(record => isHotCostItem(record, today));
  if (state.logFilter === "critical") records = records.filter(record => record.critical_path === "Yes");
  if (state.logFilter === "longLead") records = records.filter(isLongLead);
  if (state.logFilter === "due") records = records.filter(record => submittalTiming(record, today) === "due");
  if (state.logFilter === "overdue") records = records.filter(record => submittalTiming(record, today) === "overdue");
  if (state.logFilter === "submittalDueOverdue") {
    records = records.filter(record => ["due", "overdue"].includes(submittalTiming(record, today)));
  }
  if (state.logFilter === "deliveryOverdue") records = records.filter(record => deliveryOverdue(record, today));
  if (state.logFilter === "warnings") records = records.filter(record => recordWarnings(record).length > 0);
  if (state.logFilter === "dueSoon") {
    const end = dateToIso(addDays(isoToDate(today), 14));
    records = records.filter(record => !SUBMITTAL_COMPLETE.has(record.submittal_status) &&
      [record.submittal_obtain_by_date, record.submittal_due_date].some(date => date && date >= today && date < end));
  }
  if (state.statusFilter !== "all") {
    records = records.filter(record => record.submittal_status === state.statusFilter || record.procurement_status === state.statusFilter);
  }
  const query = state.query.trim().toLocaleLowerCase();
  if (query) {
    records = records.filter(record => [
      record.schedule_id,
      record.material_name,
      record.construction_phase,
      record.notes
    ].some(value => String(value ?? "").toLocaleLowerCase().includes(query)));
  }
  records.sort((left, right) => {
    let a = left[state.sortKey] ?? "";
    let b = right[state.sortKey] ?? "";
    if (state.sortKey === "lead_time_months") {
      a = Number(a);
      b = Number(b);
      return (a - b) * state.sortDirection;
    }
    return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: "base" }) * state.sortDirection;
  });
  return records;
}

function renderLog() {
  const statusOptions = ["all", ...SUBMITTAL_STATUSES, ...PROCUREMENT_STATUSES.filter(status => !SUBMITTAL_STATUSES.includes(status))];
  const filters = [
    ["all", "All records"],
    ["hot", "Hot cost items"],
    ["critical", "Critical path"],
    ["longLead", "Long lead"],
    ["submittalDueOverdue", "Submittals due / overdue"],
    ["due", "Submittals due today"],
    ["overdue", "Submittals overdue"],
    ["deliveryOverdue", "Delivery overdue"],
    ["dueSoon", "Next 14 calendar days"],
    ["warnings", "Status/date warnings"]
  ];
  return `<section class="panel log-panel">
      <div class="panel-heading">
        <div><h2>Procurement records</h2><p>Select a material to see its process status and next target date.</p></div>
        <span class="timeline-summary">${state.records.length} total ${state.records.length === 1 ? "record" : "records"}</span>
      </div>
      <div class="log-toolbar">
        <label class="search-box"><span aria-hidden="true">⌕</span><input id="log-search" type="search" value="${escapeHtml(state.query)}" placeholder="Search ID, material, phase, or notes" aria-label="Search procurement records"></label>
        <select id="log-filter" class="filter-select" aria-label="Filter records">
          ${filters.map(([value, label]) => `<option value="${value}"${state.logFilter === value ? " selected" : ""}>${label}</option>`).join("")}
        </select>
        <select id="status-filter" class="filter-select" aria-label="Filter by status">
          ${statusOptions.map(value => `<option value="${escapeHtml(value)}"${state.statusFilter === value ? " selected" : ""}>${value === "all" ? "All statuses" : escapeHtml(value)}</option>`).join("")}
        </select>
        <span id="result-count" class="result-count"></span>
      </div>
      <div class="table-wrap">
        <table class="record-table">
          <thead><tr>
            <th><button type="button" class="sort-button" data-action="sort-records" data-key="schedule_id">Schedule ID</button></th>
            <th><button type="button" class="sort-button" data-action="sort-records" data-key="material_name">Material / phase</button></th>
            <th><button type="button" class="sort-button" data-action="sort-records" data-key="lead_time_months">Lead time</button></th>
            <th>Next step / target date</th>
            <th class="date-heading"><button type="button" class="sort-button" data-action="sort-records" data-key="submittal_obtain_by_date">Submittal obtain-by</button></th>
            <th class="date-heading"><button type="button" class="sort-button" data-action="sort-records" data-key="submittal_due_date">Submittal due</button></th>
            <th class="date-heading"><button type="button" class="sort-button" data-action="sort-records" data-key="planned_on_site_date">Planned on site</button></th>
            <th><button type="button" class="sort-button" data-action="sort-records" data-key="critical_path">Critical path</button></th>
            <th>Checks</th><th>Actions</th>
          </tr></thead>
          <tbody id="record-table-body"></tbody>
        </table>
      </div>
    </section>`;
}

function renderLogTable() {
  const body = document.getElementById("record-table-body");
  if (!body) return;
  const records = getFilteredRecords();
  const resultCount = document.getElementById("result-count");
  resultCount.textContent = `${records.length} ${records.length === 1 ? "record" : "records"} shown`;
  if (!records.length) {
    body.innerHTML = `<tr><td class="empty-table" colspan="10">No records match the current search and filters.</td></tr>`;
    return;
  }
  body.innerHTML = records.map(record => {
    const warnings = recordWarnings(record);
    const timing = submittalTiming(record);
    const nextStep = getNextProcessStep(record);
    const nextStepOverdue = nextStep.date && !nextStep.complete && nextStep.date < todayIso();
    const chips = [];
    if (timing === "due") chips.push(`<span class="pill orange">Due today</span>`);
    if (timing === "overdue") chips.push(`<span class="pill red">Submittal overdue</span>`);
    if (deliveryOverdue(record)) chips.push(`<span class="pill red">Delivery overdue</span>`);
    if (isLongLead(record)) chips.push(`<span class="pill orange">Long lead</span>`);
    if (isHotCostItem(record)) chips.push(`<span class="pill red">Hot cost</span>`);
    if (warnings.length) chips.push(`<span class="warning-count" title="${escapeHtml(warnings.join(" "))}">${warnings.length} ${warnings.length === 1 ? "warning" : "warnings"}</span>`);
    return `<tr>
      <td><span class="record-id">${escapeHtml(record.schedule_id)}</span></td>
      <td class="material-cell"><button type="button" class="record-link" data-action="open-record" data-id="${escapeHtml(record.schedule_id)}" aria-label="View procurement process for ${escapeHtml(record.material_name)}"><strong>${escapeHtml(record.material_name)}</strong></button><small>${escapeHtml(record.construction_phase || "No phase assigned")}</small></td>
      <td>${escapeHtml(formatLeadTime(record.lead_time_months))}</td>
      <td class="next-step-cell"><strong>${escapeHtml(nextStep.label)}</strong><small>${escapeHtml(nextStep.dueLabel)}${nextStepOverdue ? ` <span class="next-step-overdue">Overdue</span>` : ""}</small></td>
      <td class="date-cell">${escapeHtml(formatDate(record.submittal_obtain_by_date))}</td>
      <td class="date-cell">${escapeHtml(formatDate(record.submittal_due_date))}</td>
      <td class="date-cell">${escapeHtml(formatDate(record.planned_on_site_date))}</td>
      <td><span class="pill ${record.critical_path === "Yes" ? "red" : ""}">${record.critical_path === "Yes" ? "Yes" : "No"}</span></td>
      <td>${chips.join(" ") || `<span class="timeline-summary">—</span>`}</td>
      <td><div class="table-actions">
        <button type="button" class="small-action" data-action="edit-record" data-id="${escapeHtml(record.schedule_id)}">Edit</button>
        <button type="button" class="small-action danger" data-action="delete-record" data-id="${escapeHtml(record.schedule_id)}">Delete</button>
      </div></td>
    </tr>`;
  }).join("");
}

function openRecordDetails(record) {
  const nextStep = getNextProcessStep(record);
  const nextStepOverdue = nextStep.date && !nextStep.complete && nextStep.date < todayIso();
  const stages = getProcessStages(record);
  const warnings = recordWarnings(record);
  const content = document.getElementById("record-details-content");
  recordDetailsDialog.dataset.id = record.schedule_id;
  content.innerHTML = `
    <div class="dialog-heading">
      <div>
        <p class="eyebrow">PROCUREMENT PROCESS</p>
        <h2 id="record-details-title">${escapeHtml(record.material_name)}</h2>
        <p class="detail-record-id">${escapeHtml(record.schedule_id)}${record.construction_phase ? ` · ${escapeHtml(record.construction_phase)}` : ""}</p>
      </div>
      <button type="button" class="dialog-close" data-action="close-details-dialog" aria-label="Close details">×</button>
    </div>
    <div class="detail-statuses">
      <span>Submittal <b class="pill ${statusClass(record.submittal_status)}">${escapeHtml(record.submittal_status)}</b></span>
      <span>Procurement <b class="pill ${statusClass(record.procurement_status)}">${escapeHtml(record.procurement_status)}</b></span>
      <span>Critical path <b class="pill ${record.critical_path === "Yes" ? "red" : ""}">${record.critical_path === "Yes" ? "Yes" : "No"}</b></span>
    </div>
    <section class="next-step-card${nextStepOverdue ? " overdue" : ""}" aria-label="Next procurement step">
      <p class="eyebrow">${nextStep.complete ? "CURRENT STATUS" : "NEXT STEP"}</p>
      <strong>${escapeHtml(nextStep.label)}</strong>
      <span>${escapeHtml(nextStep.dueLabel)}${nextStepOverdue ? ` · Overdue` : ""}</span>
    </section>
    <section class="process-section" aria-labelledby="process-stage-title">
      <h3 id="process-stage-title">Procurement milestones</h3>
      <ol class="process-stage-list">
        ${stages.map(stage => `<li class="process-stage ${stage.state}">
          <span class="process-stage-marker" aria-hidden="true"></span>
          <div><strong>${escapeHtml(stage.label)}</strong><span class="pill ${statusClass(stage.status)}">${escapeHtml(stage.status)}</span><small>${escapeHtml(stage.date)}</small></div>
        </li>`).join("")}
      </ol>
    </section>
    ${warnings.length ? `<section class="detail-warnings" aria-label="Status and date warnings"><strong>${warnings.length === 1 ? "Status/date warning" : "Status/date warnings"}</strong><ul>${warnings.map(warning => `<li>${escapeHtml(warning)}</li>`).join("")}</ul></section>` : ""}
    <div class="dialog-actions">
      <button type="button" class="button button-secondary" data-action="view-in-log" data-id="${escapeHtml(record.schedule_id)}">Open in procurement log</button>
      <button type="button" class="button button-secondary" data-action="edit-details-record" data-id="${escapeHtml(record.schedule_id)}">Edit record</button>
      <button type="button" class="button button-primary" data-action="close-details-dialog">Done</button>
    </div>`;
  recordDetailsDialog.showModal();
}

function openRecordDialog(record = null) {
  state.editingId = record ? record.schedule_id : null;
  recordForm.reset();
  document.getElementById("record-form-error").hidden = true;
  document.getElementById("record-dialog-title").textContent = record ? "Edit procurement record" : "Add procurement record";
  recordForm.elements.namedItem("submittal_status").innerHTML =
    `<option value="">Select</option>${SUBMITTAL_STATUSES.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
  recordForm.elements.namedItem("procurement_status").innerHTML =
    `<option value="">Select</option>${PROCUREMENT_STATUSES.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join("")}`;
  if (record) {
    for (const field of CSV_HEADERS) {
      const input = recordForm.elements.namedItem(field);
      if (!input) continue;
      input.value = DATE_FIELDS.includes(field) ? formatDate(record[field]).replace("—", "") : String(record[field] ?? "");
    }
  } else {
    recordForm.elements.namedItem("submittal_status").value = "Not started";
    recordForm.elements.namedItem("procurement_status").value = "Not ordered";
    recordForm.elements.namedItem("critical_path").value = "No";
  }
  recordDialog.showModal();
  window.setTimeout(() => recordForm.elements.namedItem("schedule_id").focus(), 0);
}

function formRecord() {
  const formData = new FormData(recordForm);
  const raw = Object.fromEntries(formData.entries());
  const errors = [];
  const scheduleId = String(raw.schedule_id ?? "").trim();
  const materialName = String(raw.material_name ?? "").trim();
  const phase = String(raw.construction_phase ?? "").trim();
  const leadText = String(raw.lead_time_months ?? "").trim();
  const leadTime = Number(leadText);
  if (!scheduleId) errors.push("Schedule ID is required.");
  if (!materialName) errors.push("Material name is required.");
  if (!leadText || !Number.isFinite(leadTime) || leadTime < 0) errors.push("Lead time must be a nonnegative number of calendar months.");
  if (!isValidStatus(raw.submittal_status, SUBMITTAL_STATUSES)) errors.push("Choose a valid submittal status.");
  if (!isValidStatus(raw.procurement_status, PROCUREMENT_STATUSES)) errors.push("Choose a valid procurement status.");
  if (!["Yes", "No"].includes(raw.critical_path)) errors.push("Choose Yes or No for critical path.");
  const dates = {};
  for (const fieldName of DATE_FIELDS) {
    const value = String(raw[fieldName] ?? "").trim();
    if (!value) {
      dates[fieldName] = "";
      continue;
    }
    const isoDate = parseUsDate(value);
    if (!isoDate) errors.push(`${DATE_LABELS[fieldName]} must be a valid M/D/YYYY date.`);
    else dates[fieldName] = isoDate;
  }
  const idKey = normalizeId(scheduleId);
  if (state.records.some(record =>
    normalizeId(record.schedule_id) === idKey &&
    normalizeId(record.schedule_id) !== normalizeId(state.editingId)
  )) {
    errors.push("Schedule ID must be unique within this project.");
  }
  if (errors.length) return { errors, record: null };
  return {
    errors,
    record: {
      schedule_id: scheduleId,
      material_name: materialName,
      construction_phase: phase,
      lead_time_months: leadTime,
      submittal_status: raw.submittal_status,
      submittal_obtain_by_date: dates.submittal_obtain_by_date,
      submittal_due_date: dates.submittal_due_date,
      submittal_submitted_date: dates.submittal_submitted_date,
      procurement_status: raw.procurement_status,
      order_date: dates.order_date,
      architect_approval_date: dates.architect_approval_date,
      planned_on_site_date: dates.planned_on_site_date,
      actual_on_site_date: dates.actual_on_site_date,
      critical_path: raw.critical_path,
      notes: String(raw.notes ?? "").trim()
    }
  };
}

function saveRecord(event) {
  event.preventDefault();
  const result = formRecord();
  const errorBox = document.getElementById("record-form-error");
  if (result.errors.length) {
    errorBox.textContent = result.errors.join(" ");
    errorBox.hidden = false;
    return;
  }
  if (state.editingId) {
    state.records = state.records.map(record => record.schedule_id === state.editingId ? result.record : record);
  } else {
    state.records.push(result.record);
  }
  const saved = saveProject(false);
  recordDialog.close();
  render();
  showToast(saved ? "Procurement record saved." : "Record changed in this session, but browser saving failed.", saved ? "success" : "error");
}

function deleteRecord(id) {
  const record = state.records.find(item => item.schedule_id === id);
  if (!record) return;
  if (!window.confirm(`Delete ${record.schedule_id} — ${record.material_name}? This cannot be undone.`)) return;
  state.records = state.records.filter(item => item.schedule_id !== id);
  const saved = saveProject(false);
  render();
  showToast(saved ? "Procurement record deleted." : "Record deleted in this session, but browser saving failed.", saved ? "success" : "error");
}

function downloadFile(filename, contents, type) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, "\"\"")}"` : text;
}

function recordCsvValues(record) {
  return [
    record.schedule_id,
    record.material_name,
    record.construction_phase,
    record.lead_time_months,
    record.submittal_status,
    formatDate(record.submittal_obtain_by_date).replace("—", ""),
    formatDate(record.submittal_due_date).replace("—", ""),
    formatDate(record.submittal_submitted_date).replace("—", ""),
    record.procurement_status,
    formatDate(record.order_date).replace("—", ""),
    formatDate(record.architect_approval_date).replace("—", ""),
    formatDate(record.planned_on_site_date).replace("—", ""),
    formatDate(record.actual_on_site_date).replace("—", ""),
    record.critical_path,
    record.notes
  ];
}

function exportCsv() {
  const rows = [CSV_HEADERS, ...state.records.map(recordCsvValues)];
  const contents = rows.map(row => row.map(csvEscape).join(",")).join("\r\n");
  downloadFile("procurement-records.csv", `\uFEFF${contents}`, "text/csv;charset=utf-8");
  showToast("CSV export downloaded.");
}

function downloadTemplate() {
  downloadFile("procurement-template.csv", `\uFEFF${CSV_HEADERS.join(",")}\r\n`, "text/csv;charset=utf-8");
  showToast("CSV template downloaded.");
}

function downloadBackup() {
  const backup = {
    format: BACKUP_FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    records: state.records
  };
  downloadFile("procurement-project-backup.json", JSON.stringify(backup, null, 2), "application/json;charset=utf-8");
  showToast("Project backup downloaded.");
}

function openCsvImport() {
  document.getElementById("csv-file-input").click();
}

function inspectCsv(text, filename) {
  const parsed = readCsvRows(text);
  const result = {
    filename,
    records: [],
    errors: [],
    blockedError: "",
    totalRows: 0
  };
  if (parsed.error) {
    result.blockedError = parsed.error;
    return result;
  }
  if (!parsed.rows.length) {
    result.blockedError = "The CSV file is empty.";
    return result;
  }
  const headers = parsed.rows[0].values.map(value => value.trim());
  if (headers.length !== CSV_HEADERS.length || headers.some((value, index) => value !== CSV_HEADERS[index])) {
    result.blockedError = `CSV headers must match the template exactly (${CSV_HEADERS.join(", ")}).`;
    return result;
  }

  const rows = parsed.rows.slice(1);
  result.totalRows = rows.length;
  const idCounts = new Map();
  rows.forEach(row => {
    const id = normalizeId(row.values[0]);
    if (id) idCounts.set(id, (idCounts.get(id) || 0) + 1);
  });
  const existingIds = new Set(state.records.map(record => normalizeId(record.schedule_id)));

  rows.forEach((row, index) => {
    const lineNumber = row.line || index + 2;
    const errors = [];
    if (row.values.length !== CSV_HEADERS.length) {
      errors.push(`Expected ${CSV_HEADERS.length} columns but found ${row.values.length}.`);
    }
    const resultForRow = row.values.length === CSV_HEADERS.length
      ? csvRowToRecord(row.values)
      : { errors: [], record: null };
    errors.push(...resultForRow.errors);
    const id = normalizeId(row.values[0]);
    if (id && (idCounts.get(id) || 0) > 1) errors.push(`Schedule ID "${row.values[0]}" is duplicated in this file.`);
    else if (id && existingIds.has(id)) errors.push(`Schedule ID "${row.values[0]}" already exists in this project.`);

    if (errors.length) {
      result.errors.push({ line: lineNumber, errors });
    } else if (resultForRow.record) {
      result.records.push(resultForRow.record);
    }
  });
  return result;
}

function renderImportReview(result) {
  const summary = document.getElementById("import-summary");
  const errors = document.getElementById("import-errors");
  const button = document.getElementById("confirm-import-button");
  state.pendingImport = null;
  if (result.blockedError) {
    summary.innerHTML = `<strong>Import blocked</strong><br>${escapeHtml(result.filename)}: ${escapeHtml(result.blockedError)}`;
    errors.innerHTML = "";
    button.disabled = true;
    button.textContent = "Import valid records";
    importDialog.showModal();
    return;
  }
  const validCount = result.records.length;
  const rejectedCount = result.errors.length;
  summary.innerHTML = `<strong>${escapeHtml(result.filename)}</strong><br>${validCount} valid ${validCount === 1 ? "record" : "records"} · ${rejectedCount} rejected ${rejectedCount === 1 ? "row" : "rows"} · ${result.totalRows} total ${result.totalRows === 1 ? "row" : "rows"}`;
  errors.innerHTML = result.errors.length
    ? result.errors.map(item => `<div class="import-error-row"><strong>Row ${item.line}</strong><span>${item.errors.map(escapeHtml).join("<br>")}</span></div>`).join("")
    : `<div class="import-success">All rows are valid. Review the total above before importing.</div>`;
  state.pendingImport = validCount ? result : null;
  button.disabled = validCount === 0;
  button.textContent = validCount ? `Import ${validCount} valid ${validCount === 1 ? "record" : "records"}` : "No valid records";
  importDialog.showModal();
}

async function handleCsvFile(file) {
  if (!file) return;
  if (!file.name.toLocaleLowerCase().endsWith(".csv")) {
    renderImportReview({ filename: file.name, blockedError: "Choose a CSV file. Excel and other file formats are not supported." });
    return;
  }
  try {
    const text = await file.text();
    renderImportReview(inspectCsv(text, file.name));
  } catch (error) {
    renderImportReview({ filename: file.name, blockedError: `The file could not be read: ${error.message}` });
  }
}

function confirmCsvImport() {
  const pending = state.pendingImport;
  if (!pending || !pending.records.length) return;
  const imported = pending.records.length;
  state.records.push(...pending.records);
  state.pendingImport = null;
  importDialog.close();
  const saved = saveProject(false);
  state.view = "log";
  state.logFilter = "all";
  state.statusFilter = "all";
  state.query = "";
  render();
  showToast(saved
    ? `Imported ${imported} ${imported === 1 ? "record" : "records"}.`
    : `Imported ${imported} records in this session, but browser saving failed.`,
  saved ? "success" : "error");
}

function validateBackupRecords(records) {
  if (!Array.isArray(records)) return ["Backup must contain a records array."];
  const errors = [];
  const ids = new Set();
  records.forEach((record, index) => {
    const rowErrors = validateStoredRecord(record);
    const id = normalizeId(record?.schedule_id);
    if (id && ids.has(id)) rowErrors.push("Schedule ID is duplicated in the backup.");
    if (id) ids.add(id);
    if (rowErrors.length) errors.push(`Record ${index + 1}: ${rowErrors.join(" ")}`);
  });
  return errors;
}

async function restoreBackup(file) {
  if (!file) return;
  if (!file.name.toLocaleLowerCase().endsWith(".json")) {
    showToast("Choose a JSON project backup file.", "error");
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch (error) {
    showToast(`JSON backup could not be read: ${error.message}`, "error");
    return;
  }
  if (parsed?.format !== BACKUP_FORMAT || parsed?.version !== 1) {
    showToast("This file is not a supported Procurement Overview project backup.", "error");
    return;
  }
  const errors = validateBackupRecords(parsed.records);
  if (errors.length) {
    showToast(`Backup was not restored. ${errors.slice(0, 3).join(" ")}`, "error");
    return;
  }
  if (!window.confirm(`Replace the current project with ${parsed.records.length} records from this backup?`)) return;
  state.records = parsed.records;
  state.bootError = "";
  const saved = saveProject(false);
  state.view = "overview";
  render();
  showToast(saved ? "Project backup restored." : "Backup restored for this session, but browser saving failed.", saved ? "success" : "error");
}

function closeImportDialog() {
  state.pendingImport = null;
  importDialog.close();
  document.getElementById("csv-file-input").value = "";
}

function handleAction(button) {
  const action = button.dataset.action;
  if (action === "add-record") openRecordDialog();
  if (action === "edit-record") {
    const record = state.records.find(item => item.schedule_id === button.dataset.id);
    if (record) openRecordDialog(record);
  }
  if (action === "open-record") {
    const record = state.records.find(item => item.schedule_id === button.dataset.id);
    if (record) openRecordDetails(record);
  }
  if (action === "close-details-dialog") recordDetailsDialog.close();
  if (action === "edit-details-record") {
    const record = state.records.find(item => item.schedule_id === button.dataset.id);
    recordDetailsDialog.close();
    if (record) openRecordDialog(record);
  }
  if (action === "view-in-log") {
    recordDetailsDialog.close();
    navigateToLog("all", button.dataset.id || "");
  }
  if (action === "delete-record") deleteRecord(button.dataset.id);
  if (action === "close-record-dialog") recordDialog.close();
  if (action === "import-csv") openCsvImport();
  if (action === "export-csv") exportCsv();
  if (action === "download-template") downloadTemplate();
  if (action === "backup-json") downloadBackup();
  if (action === "restore-json") document.getElementById("json-file-input").click();
  if (action === "confirm-import") confirmCsvImport();
  if (action === "close-import-dialog") closeImportDialog();
  if (action === "apply-filter") navigateToLog(button.dataset.filter || "all");
  if (action === "sort-records") {
    const key = button.dataset.key;
    state.sortDirection = state.sortKey === key ? state.sortDirection * -1 : 1;
    state.sortKey = key;
    renderLogTable();
  }
}

function bindEvents() {
  document.addEventListener("click", event => {
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      event.preventDefault();
      setPage(viewButton.dataset.view);
      return;
    }
    const actionButton = event.target.closest("[data-action]");
    if (actionButton) {
      handleAction(actionButton);
      return;
    }
    const menuButton = event.target.closest("#more-actions-button");
    if (menuButton) {
      const menu = document.getElementById("more-actions-menu");
      const open = menu.hidden;
      menu.hidden = !open;
      menuButton.setAttribute("aria-expanded", String(open));
      return;
    }
    if (!event.target.closest(".more-actions")) {
      document.getElementById("more-actions-menu").hidden = true;
      document.getElementById("more-actions-button").setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("input", event => {
    if (event.target.id === "log-search") {
      state.query = event.target.value;
      renderLogTable();
    }
  });

  document.addEventListener("change", event => {
    if (event.target.id === "log-filter") {
      state.logFilter = event.target.value;
      renderLogTable();
    } else if (event.target.id === "status-filter") {
      state.statusFilter = event.target.value;
      renderLogTable();
    } else if (event.target.id === "csv-file-input") {
      handleCsvFile(event.target.files?.[0]);
    } else if (event.target.id === "json-file-input") {
      restoreBackup(event.target.files?.[0]);
      event.target.value = "";
    }
  });

  recordForm.addEventListener("submit", saveRecord);
}

function initialize() {
  bindEvents();
  loadProject();
  render();
}

initialize();
