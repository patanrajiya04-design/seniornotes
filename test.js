import assert from "assert";
import { filterNotes, sortNotes, topics, years, voteDelta, validate } from "./src/logic.js";

const notes = [
  { id: 1, type: "interview", topic: "Google", branch: "CSE", year: 2024, title: "Google SDE intern", body: "three rounds of DSA", upvotes: 5, createdAt: 100 },
  { id: 2, type: "interview", topic: "TCS", branch: "ECE", year: 2024, title: "TCS Ninja", body: "aptitude then HR", upvotes: 9, createdAt: 200 },
  { id: 3, type: "tip", topic: "DBMS", branch: "CSE", year: 2023, title: "Normalisation shortcut", body: "draw the dependency graph", upvotes: 9, createdAt: 300 },
  { id: 4, type: "interview", topic: "Google", branch: "IT", year: 2023, title: "Google STEP", body: "graphs and dp", upvotes: 1, createdAt: 400 },
];

// filters combine (AND)
assert.deepStrictEqual(filterNotes(notes, { topic: "Google" }).map((n) => n.id), [1, 4]);
assert.deepStrictEqual(filterNotes(notes, { topic: "Google", branch: "CSE" }).map((n) => n.id), [1]);
assert.deepStrictEqual(filterNotes(notes, { year: 2023 }).map((n) => n.id), [3, 4]);
assert.deepStrictEqual(filterNotes(notes, { type: "tip" }).map((n) => n.id), [3]);
assert.deepStrictEqual(filterNotes(notes, { q: "DP" }).map((n) => n.id), [4]);
assert.strictEqual(filterNotes(notes, {}).length, 4);
assert.strictEqual(filterNotes(notes, { topic: "Infosys" }).length, 0);

// top: most upvotes, newer wins ties; new: newest first
assert.deepStrictEqual(sortNotes(notes, "top").map((n) => n.id), [3, 2, 1, 4]);
assert.deepStrictEqual(sortNotes(notes, "new").map((n) => n.id), [4, 3, 2, 1]);
assert.strictEqual(notes[0].id, 1); // original array is not changed

assert.deepStrictEqual(topics(notes, "interview"), [["Google", 2], ["TCS", 1]]);
assert.deepStrictEqual(years(notes), [2024, 2023]);

// one upvote per user: first vote +1, second vote takes it back
assert.strictEqual(voteDelta(false), 1);
assert.strictEqual(voteDelta(true), -1);

// validation
const good = { type: "interview", topic: "Google", title: "Google SDE intern", body: "x".repeat(50), branch: "CSE", year: "2024" };
assert.deepStrictEqual(validate(good), {});
assert.ok(validate({ ...good, title: "hi" }).title);
assert.ok(validate({ ...good, body: "short" }).body);
assert.ok(validate({ ...good, topic: " " }).topic);
assert.ok(validate({ ...good, branch: "" }).branch);
assert.ok(validate({ ...good, year: "20x4" }).year);

console.log("All logic tests passed");
