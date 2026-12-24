"use strict";

const SUBJECTS = [
  { id: "bcs301", code: "BCS301", name: "Data Structure" },
  { id: "bcs302", code: "BCS302", name: "Computer Organization & Architecture" },
  { id: "bcs303", code: "BCS303", name: "Discrete Structures & Theory of Logic" },
  { id: "bas303", code: "BAS303", name: "Mathematics-IV" },
  { id: "bve301", code: "BVE301", name: "Human Values" },
  { id: "bcc301", code: "BCC301", name: "Cyber Security" },
];
const UNITS_PER_SUBJECT = 5;
// Previous-year papers worth practising, newest first.
const PYQ_YEARS = [2026, 2025, 2024, 2023, 2022];
const STORAGE_KEY = "exam-saathi-v1";

function defaultState() {
  return { units: {}, pyq: {}, pyqYears: {}, tasks: [], revisions: {} };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      units: parsed.units || {},
      pyq: parsed.pyq || {},
      pyqYears: parsed.pyqYears || {},
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      revisions: parsed.revisions || {},
    };
  } catch {
    return defaultState();
  }
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function unitKey(subjectId, unit) {
  return subjectId + "-unit-" + unit;
}

const REVISION_DUE_DAYS = 3;

function todayKey(date) {
  const d = date || new Date();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function daysSince(dateKey) {
  if (!dateKey) return null;
  const then = new Date(dateKey + "T00:00:00");
  const now = new Date(todayKey() + "T00:00:00");
  if (Number.isNaN(then.getTime())) return null;
  return Math.round((now - then) / 86400000);
}

function revisionStatus(key) {
  const days = daysSince(state.revisions[key]);
  if (days === null) return { label: "Not revised yet", due: true, days: null };
  if (days <= 0) return { label: "Revised today", due: false, days };
  const label = days === 1 ? "Revised yesterday" : "Revised " + days + " days ago";
  return { label: days >= REVISION_DUE_DAYS ? label + " · due again" : label, due: days >= REVISION_DUE_DAYS, days };
}

function markRevised(key) {
  state.revisions[key] = todayKey();
  saveState();
  renderSubjects();
  renderRevisionDue();
}

function subjectDoneCount(subjectId) {
  let done = 0;
  for (let unit = 1; unit <= UNITS_PER_SUBJECT; unit += 1) {
    if (state.units[unitKey(subjectId, unit)]) done += 1;
  }
  return done;
}

function pyqDoneCount(subjectId) {
  const years = state.pyqYears[subjectId] || {};
  return PYQ_YEARS.filter((year) => years[year]).length;
}

function renderPyqSummary() {
  const el = document.getElementById("pyqSummary");
  if (!el) return;
  const total = SUBJECTS.length * PYQ_YEARS.length;
  const done = SUBJECTS.reduce((sum, subject) => sum + pyqDoneCount(subject.id), 0);
  el.textContent =
    "PYQ practice: " + done + " of " + total + " papers done" +
    (done === total ? " — saare saal ke paper ho gaye!" : " · har subject ke neeche saal tick karo.");
}

function pyqSection(subject) {
  const section = document.createElement("div");
  section.className = "pyq-section";

  const head = document.createElement("p");
  head.className = "pyq-head";
  head.textContent =
    "PYQ practice · " + pyqDoneCount(subject.id) + "/" + PYQ_YEARS.length + " papers";
  section.appendChild(head);

  const years = document.createElement("div");
  years.className = "pyq-years";
  PYQ_YEARS.forEach((year) => {
    const label = document.createElement("label");
    label.className = "pyq-year";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = Boolean((state.pyqYears[subject.id] || {})[year]);
    box.setAttribute("aria-label", subject.code + " " + year + " PYQ practiced");
    box.addEventListener("change", () => {
      if (!state.pyqYears[subject.id]) state.pyqYears[subject.id] = {};
      state.pyqYears[subject.id][year] = box.checked;
      // Keep the old single PYQ flag in sync for older saved data.
      state.pyq[subject.id] = pyqDoneCount(subject.id) > 0;
      saveState();
      renderSubjects();
      renderPyqSummary();
    });
    const text = document.createElement("span");
    text.textContent = String(year);
    if (box.checked) text.className = "done-text";
    label.append(box, text);
    years.appendChild(label);
  });
  section.appendChild(years);
  return section;
}

function renderSubjects() {
  const grid = document.getElementById("subjectGrid");
  grid.innerHTML = "";

  SUBJECTS.forEach((subject) => {
    const card = document.createElement("article");
    card.className = "subject-card";

    const title = document.createElement("h3");
    title.textContent = subject.name;
    card.appendChild(title);

    const code = document.createElement("p");
    code.className = "subject-code";
    code.textContent = subject.code + " · " + subjectDoneCount(subject.id) + "/" + UNITS_PER_SUBJECT + " units";
    card.appendChild(code);

    const track = document.createElement("div");
    track.className = "subject-progress";
    const fill = document.createElement("div");
    fill.style.width = (subjectDoneCount(subject.id) / UNITS_PER_SUBJECT) * 100 + "%";
    track.appendChild(fill);
    card.appendChild(track);

    const list = document.createElement("ul");
    list.className = "unit-list";

    for (let unit = 1; unit <= UNITS_PER_SUBJECT; unit += 1) {
      const key = unitKey(subject.id, unit);
      const row = checkboxRow("Unit " + unit, Boolean(state.units[key]), (checked) => {
        state.units[key] = checked;
        saveState();
        renderSubjects();
        renderOverall();
        renderRevisionDue();
      });
      if (state.units[key]) {
        const status = revisionStatus(key);
        const meta = document.createElement("span");
        meta.className = "revision-meta" + (status.due ? " revision-due-text" : "");
        meta.textContent = status.label;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn-revise";
        button.textContent = "Mark revised";
        button.setAttribute("aria-label", "Mark " + subject.code + " Unit " + unit + " revised today");
        button.addEventListener("click", () => markRevised(key));
        row.classList.add("unit-row");
        row.append(meta, button);
      }
      list.appendChild(row);
    }

    card.appendChild(list);
    card.appendChild(pyqSection(subject));
    grid.appendChild(card);
  });
}

function checkboxRow(labelText, checked, onChange) {
  const item = document.createElement("li");
  const label = document.createElement("label");
  const box = document.createElement("input");
  box.type = "checkbox";
  box.checked = checked;
  const text = document.createElement("span");
  text.textContent = labelText;
  if (checked) text.className = "done-text";
  box.addEventListener("change", () => onChange(box.checked));
  label.append(box, text);
  item.appendChild(label);
  return item;
}

function renderRevisionDue() {
  const list = document.getElementById("revisionList");
  const empty = document.getElementById("revisionEmpty");
  if (!list || !empty) return;
  list.innerHTML = "";
  const due = [];
  SUBJECTS.forEach((subject) => {
    for (let unit = 1; unit <= UNITS_PER_SUBJECT; unit += 1) {
      const key = unitKey(subject.id, unit);
      if (!state.units[key]) continue;
      const status = revisionStatus(key);
      if (status.due) due.push({ subject, unit, key, status });
    }
  });
  // Never-revised first, then the oldest revision first.
  due.sort((a, b) => {
    if (a.status.days === null && b.status.days === null) return 0;
    if (a.status.days === null) return -1;
    if (b.status.days === null) return 1;
    return b.status.days - a.status.days;
  });
  empty.style.display = due.length ? "none" : "";
  due.forEach(({ subject, unit, key, status }) => {
    const item = document.createElement("li");
    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = subject.code + " · Unit " + unit + " — " + status.label.toLowerCase();
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn-revise";
    button.textContent = "Mark revised";
    button.addEventListener("click", () => markRevised(key));
    item.append(text, button);
    list.appendChild(item);
  });
}

function renderOverall() {
  const total = SUBJECTS.length * UNITS_PER_SUBJECT;
  const done = SUBJECTS.reduce((sum, subject) => sum + subjectDoneCount(subject.id), 0);
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  document.getElementById("overallPercent").textContent = percent + "%";
  document.getElementById("overallCount").textContent = done + " of " + total + " units done";
  document.getElementById("overallBar").style.width = percent + "%";
  document.getElementById("overallBarWrap").setAttribute("aria-valuenow", String(percent));
}

function renderTasks() {
  const list = document.getElementById("taskList");
  list.innerHTML = "";
  document.getElementById("taskEmpty").style.display = state.tasks.length ? "none" : "";

  state.tasks.forEach((task, index) => {
    const item = document.createElement("li");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = Boolean(task.done);
    box.setAttribute("aria-label", "Mark target done");
    box.addEventListener("change", () => {
      state.tasks[index].done = box.checked;
      saveState();
      renderTasks();
    });

    const text = document.createElement("span");
    text.className = "task-text" + (task.done ? " task-done" : "");
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Delete target");
    remove.addEventListener("click", () => {
      state.tasks.splice(index, 1);
      saveState();
      renderTasks();
    });

    item.append(box, text, remove);
    list.appendChild(item);
  });
}

document.getElementById("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = document.getElementById("taskInput");
  const text = input.value.trim();
  if (!text) return;
  state.tasks.push({ text, done: false });
  input.value = "";
  saveState();
  renderTasks();
});

document.getElementById("resetProgress").addEventListener("click", () => {
  if (!window.confirm("Saara unit progress reset kar dein? Tasks bane rahenge.")) return;
  state.units = {};
  state.pyq = {};
  state.pyqYears = {};
  state.revisions = {};
  saveState();
  renderSubjects();
  renderOverall();
  renderPyqSummary();
  renderRevisionDue();
});

// 25-minute focus timer
const FOCUS_SECONDS = 25 * 60;
let secondsLeft = FOCUS_SECONDS;
let timerId = null;

function renderTimer() {
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  document.getElementById("timerDisplay").textContent = minutes + ":" + seconds;
  document.getElementById("timerToggle").textContent = timerId ? "Pause" : "Start";
}

function stopTimer() {
  if (timerId) window.clearInterval(timerId);
  timerId = null;
}

document.getElementById("timerToggle").addEventListener("click", () => {
  if (timerId) {
    stopTimer();
    renderTimer();
    return;
  }
  if (secondsLeft <= 0) secondsLeft = FOCUS_SECONDS;
  timerId = window.setInterval(() => {
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      secondsLeft = 0;
      stopTimer();
      window.alert("Focus session complete. Chhota break lo, phir agla unit.");
    }
    renderTimer();
  }, 1000);
  renderTimer();
});

document.getElementById("timerReset").addEventListener("click", () => {
  stopTimer();
  secondsLeft = FOCUS_SECONDS;
  renderTimer();
});

// Dark / light theme toggle, remembered between visits.
const THEME_KEY = "exam-saathi-theme";

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function renderThemeToggle() {
  const dark = currentTheme() === "dark";
  const toggle = document.getElementById("themeToggle");
  toggle.textContent = dark ? "☀️ Light" : "🌙 Dark";
  toggle.setAttribute("aria-pressed", String(dark));
  toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}

document.getElementById("themeToggle").addEventListener("click", () => {
  const next = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Theme still applies for this visit if storage is unavailable.
  }
  renderThemeToggle();
});

renderThemeToggle();
renderSubjects();
renderOverall();
renderPyqSummary();
renderRevisionDue();
renderTasks();
renderTimer();
