import { test } from "node:test";
import assert from "node:assert/strict";
import {
  addTask, courseProgress, daysUntil, formatTimer, parseDate,
  removeTask, sortTasks, summarize, toggleTask, validateTask,
} from "../js/planner.js";

const today = new Date(2026, 11, 18); // Dec 18, 2026

test("parseDate accepts real dates and rejects impossible ones", () => {
  assert.ok(parseDate("2026-12-18"));
  assert.equal(parseDate("2026-02-30"), null);
  assert.equal(parseDate("12/18/2026"), null);
  assert.equal(parseDate(""), null);
});

test("daysUntil counts whole days in both directions", () => {
  assert.equal(daysUntil("2026-12-18", today), 0);
  assert.equal(daysUntil("2026-12-25", today), 7);
  assert.equal(daysUntil("2026-12-15", today), -3);
  assert.equal(daysUntil("nope", today), null);
});

test("validateTask reports each problem", () => {
  const errors = validateTask({ title: " ", course: "", due: "2026-13-01", priority: "urgent" });
  assert.deepEqual(Object.keys(errors).sort(), ["course", "due", "priority", "title"]);
  assert.deepEqual(validateTask({ title: "Essay", course: "ENG 101" }), {});
});

test("addTask trims input and applies defaults", () => {
  const { tasks, errors } = addTask([], { title: "  Read ch. 4 ", course: " CS 4200 " }, 1000);
  assert.deepEqual(errors, {});
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, "Read ch. 4");
  assert.equal(tasks[0].course, "CS 4200");
  assert.equal(tasks[0].priority, "medium");
  assert.equal(tasks[0].done, false);
  assert.equal(tasks[0].due, null);
});

test("addTask leaves the list unchanged on invalid input", () => {
  const existing = [{ id: "a" }];
  const result = addTask(existing, { title: "", course: "X" });
  assert.equal(result.tasks, existing);
  assert.ok(result.errors.title);
});

test("toggleTask and removeTask do not mutate the original array", () => {
  const original = [{ id: "a", done: false }, { id: "b", done: false }];
  const toggled = toggleTask(original, "a");
  assert.equal(toggled[0].done, true);
  assert.equal(original[0].done, false);
  assert.deepEqual(removeTask(original, "a").map((t) => t.id), ["b"]);
});

test("sortTasks orders open before done, by due date, then priority", () => {
  const tasks = [
    { id: "1", title: "done early", due: "2026-12-01", priority: "high", done: true },
    { id: "2", title: "no date", due: null, priority: "high", done: false },
    { id: "3", title: "later", due: "2026-12-30", priority: "high", done: false },
    { id: "4", title: "soon low", due: "2026-12-20", priority: "low", done: false },
    { id: "5", title: "soon high", due: "2026-12-20", priority: "high", done: false },
  ];
  assert.deepEqual(sortTasks(tasks).map((t) => t.id), ["5", "4", "3", "2", "1"]);
});

test("courseProgress groups by course with percentages", () => {
  const tasks = [
    { course: "B", done: true }, { course: "B", done: false },
    { course: "A", done: true },
  ];
  assert.deepEqual(courseProgress(tasks), [
    { course: "A", total: 1, done: 1, percent: 100 },
    { course: "B", total: 2, done: 1, percent: 50 },
  ]);
});

test("summarize counts overdue and due-soon among open tasks only", () => {
  const tasks = [
    { due: "2026-12-10", done: false },
    { due: "2026-12-20", done: false },
    { due: "2027-02-01", done: false },
    { due: null, done: false },
    { due: "2026-12-01", done: true },
  ];
  assert.deepEqual(summarize(tasks, today), {
    total: 5, open: 4, completed: 1, overdue: 1, dueSoon: 1,
  });
});

test("formatTimer pads minutes and seconds and never goes negative", () => {
  assert.equal(formatTimer(1500), "25:00");
  assert.equal(formatTimer(65), "01:05");
  assert.equal(formatTimer(-4), "00:00");
});
