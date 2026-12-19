// Pure planner logic: no DOM or storage access, so it is easy to unit test.

export const PRIORITIES = ["high", "medium", "low"];
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

/** Parse "YYYY-MM-DD" as a local date (avoids timezone shifts from Date.parse). */
export function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const date = new Date(y, m - 1, d);
  const valid = date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  return valid ? date : null;
}

export function toISODate(date) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Whole days from `today` to `target` (negative when target is in the past). */
export function daysUntil(target, today = new Date()) {
  const t = parseDate(target);
  if (!t) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((t - start) / 86_400_000);
}

export function validateTask({ title, course, due, priority }) {
  const errors = {};
  if (typeof title !== "string" || !title.trim()) errors.title = "Title is required";
  else if (title.trim().length > 100) errors.title = "Title must be 100 characters or fewer";
  if (typeof course !== "string" || !course.trim()) errors.course = "Course is required";
  if (due && !parseDate(due)) errors.due = "Due date must be a valid date";
  if (priority && !PRIORITIES.includes(priority)) errors.priority = "Priority must be high, medium, or low";
  return errors;
}

export function addTask(tasks, input, now = Date.now()) {
  const errors = validateTask(input);
  if (Object.keys(errors).length) return { tasks, errors };
  const task = {
    id: `t${now}-${tasks.length}`,
    title: input.title.trim(),
    course: input.course.trim(),
    due: input.due || null,
    priority: input.priority || "medium",
    done: false,
  };
  return { tasks: [...tasks, task], errors: {} };
}

export function toggleTask(tasks, id) {
  return tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
}

export function removeTask(tasks, id) {
  return tasks.filter((t) => t.id !== id);
}

/**
 * Order tasks: open before done, then earliest due date (no date last),
 * then higher priority, then title.
 */
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    if (a.due !== b.due) {
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due < b.due ? -1 : 1;
    }
    const byPriority = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
    return byPriority || a.title.localeCompare(b.title);
  });
}

export function courseProgress(tasks) {
  const byCourse = new Map();
  for (const t of tasks) {
    const entry = byCourse.get(t.course) ?? { course: t.course, total: 0, done: 0 };
    entry.total += 1;
    if (t.done) entry.done += 1;
    byCourse.set(t.course, entry);
  }
  return [...byCourse.values()]
    .map((c) => ({ ...c, percent: Math.round((c.done / c.total) * 100) }))
    .sort((a, b) => a.course.localeCompare(b.course));
}

export function summarize(tasks, today = new Date()) {
  let overdue = 0;
  let dueSoon = 0;
  let open = 0;
  for (const t of tasks) {
    if (t.done) continue;
    open += 1;
    const days = t.due ? daysUntil(t.due, today) : null;
    if (days !== null && days < 0) overdue += 1;
    else if (days !== null && days <= 7) dueSoon += 1;
  }
  return { total: tasks.length, open, completed: tasks.length - open, overdue, dueSoon };
}

/** Format seconds as MM:SS for the focus timer. */
export function formatTimer(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
