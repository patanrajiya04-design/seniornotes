export const BRANCHES = ["CSE", "IT", "AI & DS", "ECE", "EEE", "Mechanical", "Civil", "Other"];
export const TYPES = { interview: "Interview experience", tip: "Subject tip" };

// Firestore timestamps have toMillis(); demo data uses plain numbers.
// A just-written note has no server time yet, so treat it as "now".
export const millis = (t) => (t && t.toMillis ? t.toMillis() : typeof t === "number" ? t : Date.now());

// Keep notes that match every filter that is set. Empty filter = match all.
export function filterNotes(notes, { type = "", topic = "", branch = "", year = "", q = "" } = {}) {
  const text = q.trim().toLowerCase();
  return notes.filter(
    (n) =>
      (!type || n.type === type) &&
      (!topic || n.topic === topic) &&
      (!branch || n.branch === branch) &&
      (!year || String(n.year) === String(year)) &&
      (!text || (n.title + " " + n.body + " " + n.topic).toLowerCase().includes(text))
  );
}

// "top" = most upvotes first (newer wins a tie). "new" = newest first.
export function sortNotes(notes, by = "top") {
  const list = [...notes];
  if (by === "new") return list.sort((a, b) => millis(b.createdAt) - millis(a.createdAt));
  return list.sort((a, b) => b.upvotes - a.upvotes || millis(b.createdAt) - millis(a.createdAt));
}

// Distinct companies / subjects with how many notes each, most-used first.
export function topics(notes, type = "") {
  const count = {};
  notes.filter((n) => !type || n.type === type).forEach((n) => (count[n.topic] = (count[n.topic] || 0) + 1));
  return Object.entries(count).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

export function years(notes) {
  return [...new Set(notes.map((n) => n.year))].sort((a, b) => b - a);
}

// One upvote per user: voting again takes it back. Returns the count change.
export function voteDelta(hasVoted) {
  return hasVoted ? -1 : 1;
}

// Returns an object of problems; empty object = fine to post.
export function validate(d) {
  const e = {};
  if (!TYPES[d.type]) e.type = "Pick a type.";
  if (!d.topic.trim()) e.topic = d.type === "tip" ? "Add the subject." : "Add the company.";
  if (d.topic.trim().length > 40) e.topic = "Keep it under 40 characters.";
  if (d.title.trim().length < 5) e.title = "Give it a title of at least 5 characters.";
  if (d.title.trim().length > 100) e.title = "Keep the title under 100 characters.";
  if (d.body.trim().length < 40) e.body = "Write at least 40 characters so it helps someone.";
  if (d.body.trim().length > 3000) e.body = "Keep it under 3000 characters.";
  if (!BRANCHES.includes(d.branch)) e.branch = "Pick your branch.";
  const y = Number(d.year);
  if (!Number.isInteger(y) || y < 2015 || y > 2035) e.year = "Enter a passing-out year like 2025.";
  return e;
}

export function ago(t) {
  const s = Math.max(0, (Date.now() - millis(t)) / 1000);
  if (s < 3600) return Math.max(1, Math.floor(s / 60)) + "m ago";
  if (s < 86400) return Math.floor(s / 3600) + "h ago";
  if (s < 86400 * 30) return Math.floor(s / 86400) + "d ago";
  return new Date(millis(t)).toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}
