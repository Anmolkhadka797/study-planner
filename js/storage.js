const KEY = "study-planner-v1";

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.tasks)) return parsed;
  } catch {
    // Corrupt or unavailable storage: fall back to an empty planner.
  }
  return { tasks: [], focusMinutesToday: { date: null, minutes: 0 } };
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage may be full or blocked (private mode); the app still works for this session.
  }
}
