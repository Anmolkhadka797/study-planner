import {
  addTask, courseProgress, daysUntil, formatTimer, removeTask,
  sortTasks, summarize, toISODate, toggleTask,
} from "./planner.js";
import { loadState, saveState } from "./storage.js";

const $ = (id) => document.getElementById(id);
let state = loadState();

function persist() {
  saveState(state);
  render();
}

function dueLabel(task) {
  if (!task.due) return "No due date";
  const days = daysUntil(task.due);
  if (task.done) return `Due ${task.due}`;
  if (days < 0) return `Overdue by ${-days} day${days === -1 ? "" : "s"}`;
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  return `Due in ${days} days (${task.due})`;
}

function renderSummary() {
  const s = summarize(state.tasks);
  const tiles = [["Open", s.open], ["Due this week", s.dueSoon], ["Overdue", s.overdue], ["Completed", s.completed]];
  $("summary").replaceChildren(...tiles.map(([name, value]) => {
    const div = document.createElement("div");
    div.className = "tile";
    const strong = document.createElement("strong");
    strong.textContent = value;
    const span = document.createElement("span");
    span.textContent = name;
    div.append(strong, span);
    return div;
  }));
}

function renderCourses() {
  const list = courseProgress(state.tasks);
  $("courses").replaceChildren(...list.map((c) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = `${c.course} - ${c.done}/${c.total}`;
    const bar = document.createElement("progress");
    bar.max = 100;
    bar.value = c.percent;
    bar.setAttribute("aria-label", `${c.course} progress`);
    li.append(label, bar);
    return li;
  }));
  $("courses-empty").hidden = list.length > 0;
}

function renderTasks() {
  const sorted = sortTasks(state.tasks);
  $("tasks").replaceChildren(...sorted.map((task) => {
    const li = document.createElement("li");
    li.className = `task priority-${task.priority}${task.done ? " done" : ""}`;

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = task.done;
    check.setAttribute("aria-label", `Mark ${task.title} complete`);
    check.addEventListener("change", () => { state.tasks = toggleTask(state.tasks, task.id); persist(); });

    const text = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = task.title;
    const meta = document.createElement("small");
    meta.textContent = `${task.course} · ${task.priority} priority · ${dueLabel(task)}`;
    text.append(title, meta);

    const del = document.createElement("button");
    del.type = "button";
    del.className = "link";
    del.textContent = "Remove";
    del.addEventListener("click", () => { state.tasks = removeTask(state.tasks, task.id); persist(); });

    li.append(check, text, del);
    return li;
  }));
  $("tasks-empty").hidden = sorted.length > 0;
}

function render() {
  renderSummary();
  renderCourses();
  renderTasks();
  const today = toISODate(new Date());
  const minutes = state.focusMinutesToday.date === today ? state.focusMinutesToday.minutes : 0;
  $("focus-total").textContent = `${minutes} focus minute${minutes === 1 ? "" : "s"} today`;
}

$("task-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(event.target));
  const result = addTask(state.tasks, data);
  const errors = Object.values(result.errors);
  $("form-error").textContent = errors.join(". ");
  if (errors.length) return;
  state.tasks = result.tasks;
  event.target.reset();
  persist();
});

// Focus timer (25 minutes by default)
const FOCUS_SECONDS = 25 * 60;
let remaining = FOCUS_SECONDS;
let timerId = null;

function drawTimer() {
  $("timer").textContent = formatTimer(remaining);
  $("timer-toggle").textContent = timerId ? "Pause" : remaining === FOCUS_SECONDS ? "Start" : "Resume";
}

function finishSession() {
  clearInterval(timerId);
  timerId = null;
  remaining = FOCUS_SECONDS;
  const today = toISODate(new Date());
  const prior = state.focusMinutesToday.date === today ? state.focusMinutesToday.minutes : 0;
  state.focusMinutesToday = { date: today, minutes: prior + FOCUS_SECONDS / 60 };
  persist();
  drawTimer();
}

$("timer-toggle").addEventListener("click", () => {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  } else {
    timerId = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) finishSession();
      drawTimer();
    }, 1000);
  }
  drawTimer();
});

$("timer-reset").addEventListener("click", () => {
  clearInterval(timerId);
  timerId = null;
  remaining = FOCUS_SECONDS;
  drawTimer();
});

render();
drawTimer();
