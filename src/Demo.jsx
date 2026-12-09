import { useState } from "react";
import Board from "./Board.jsx";
import { voteDelta } from "./logic.js";

const day = 86400000;
const now = Date.now();
const seed = [
  { id: "1", type: "interview", topic: "Google", role: "STEP intern", title: "Three rounds, all DSA, one curveball on graphs", body: "Round 1 was two array problems in 45 minutes. Round 2 was a graph question that looked like BFS but needed a priority queue. They care more about how you talk through the approach than the final code. Practise saying your thinking out loud.", branch: "CSE", year: 2025, authorId: "a", authorName: "Rahul Verma", upvotes: 41, createdAt: now - 3 * day },
  { id: "2", type: "tip", topic: "DBMS", title: "Normalisation: draw the dependency graph first", body: "Do not memorise the normal forms as definitions. Write each functional dependency as an arrow, find the candidate key, and the violations show up by themselves. This turns a 10 mark question into 5 minutes.", branch: "CSE", year: 2024, authorId: "b", authorName: "Ananya Rao", upvotes: 28, createdAt: now - 6 * day },
  { id: "3", type: "interview", topic: "TCS", role: "Ninja", title: "Aptitude cutoff was the real filter", body: "The coding section was easy but the aptitude round eliminated most of the batch. Practise percentages and time and work daily for two weeks. The HR round was about relocation and shifts.", branch: "ECE", year: 2024, authorId: "c", authorName: "Imran Sheikh", upvotes: 17, createdAt: now - 9 * day },
  { id: "4", type: "tip", topic: "Operating Systems", title: "Scheduling numericals: always draw the Gantt chart", body: "Marks are given for the chart, not just the final average. Draw it neatly, mark arrival times under it, and compute waiting time as turnaround minus burst.", branch: "IT", year: 2023, authorId: "d", authorName: "Sneha Iyer", upvotes: 12, createdAt: now - 14 * day },
  { id: "5", type: "interview", topic: "Infosys", role: "Systems Engineer", title: "Pseudocode round and a long wait for results", body: "Pseudocode questions test output tracing. The interview was 20 minutes of resume questions, so know every project line you wrote.", branch: "Mechanical", year: 2024, authorId: "e", authorName: "Karthik N", upvotes: 6, createdAt: now - 20 * day },
];

export default function Demo() {
  const [notes, setNotes] = useState(seed);
  const [mine, setMine] = useState(new Set(["2"]));
  const me = { uid: "me", displayName: "Demo Student" };

  const vote = (n) => {
    const had = mine.has(n.id);
    setMine((s) => { const x = new Set(s); had ? x.delete(n.id) : x.add(n.id); return x; });
    setNotes((l) => l.map((x) => (x.id === n.id ? { ...x, upvotes: x.upvotes + voteDelta(had) } : x)));
  };
  const post = async (d) =>
    setNotes((l) => [{ ...d, id: String(Date.now()), year: Number(d.year), authorId: "me", authorName: me.displayName, upvotes: 0, createdAt: Date.now() }, ...l]);

  return (
    <Board user={me} notes={notes} myVotes={mine} onSignIn={() => {}} onSignOut={() => {}}
      onPost={post} onVote={vote} onDelete={(n) => setNotes((l) => l.filter((x) => x.id !== n.id))} />
  );
}
