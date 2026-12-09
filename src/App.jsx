import { useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import {
  collection, doc, addDoc, deleteDoc, writeBatch, increment,
  onSnapshot, query, orderBy, limit, serverTimestamp,
} from "firebase/firestore";
import { auth, db, provider, configured } from "./firebase.js";
import Board from "./Board.jsx";

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [notes, setNotes] = useState([]);
  const [myVotes, setMyVotes] = useState(new Set());
  const [error, setError] = useState("");

  useEffect(() => {
    if (!configured) return;
    return onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); });
  }, []);

  // Everyone can read notes. The newest 300 are loaded; filters run in the browser.
  useEffect(() => {
    if (!configured) return;
    const q = query(collection(db, "notes"), orderBy("createdAt", "desc"), limit(300));
    return onSnapshot(q, (s) => setNotes(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
      () => setError("Could not load notes. Check the Firestore rules are published."));
  }, []);

  // Which notes I have upvoted: one small doc per vote under my own user id.
  useEffect(() => {
    if (!user) { setMyVotes(new Set()); return; }
    return onSnapshot(collection(db, "users", user.uid, "votes"), (s) => setMyVotes(new Set(s.docs.map((d) => d.id))));
  }, [user]);

  if (!configured) {
    return <main className="setup"><h1>Setup needed</h1><p>Firebase settings are missing. Copy <code>.env.example</code> to <code>.env</code>, fill it in, and restart.</p></main>;
  }

  const signIn = () => signInWithPopup(auth, provider).catch((e) => setError(e.message));

  async function post(draft) {
    await addDoc(collection(db, "notes"), {
      type: draft.type, topic: draft.topic.trim(), title: draft.title.trim(), body: draft.body.trim(),
      role: draft.type === "interview" ? draft.role.trim() : "",
      branch: draft.branch, year: Number(draft.year),
      authorId: user.uid, authorName: user.displayName || "A senior",
      upvotes: 0, createdAt: serverTimestamp(),
    });
  }

  // The vote doc and the counter change in one batch. The rules check both together,
  // so a user can only ever move the count by one, and only once.
  async function vote(note) {
    if (!user) return signIn();
    const voted = myVotes.has(note.id);
    const batch = writeBatch(db);
    const voteRef = doc(db, "users", user.uid, "votes", note.id);
    if (voted) batch.delete(voteRef); else batch.set(voteRef, { at: serverTimestamp() });
    batch.update(doc(db, "notes", note.id), { upvotes: increment(voted ? -1 : 1) });
    try { await batch.commit(); setError(""); } catch { setError("Could not save your vote. Try again."); }
  }

  const remove = (note) => deleteDoc(doc(db, "notes", note.id)).catch(() => setError("Only the author can delete a note."));

  return (
    <Board
      user={ready ? user : null} loading={!ready} notes={notes} myVotes={myVotes} error={error}
      onSignIn={signIn} onSignOut={() => signOut(auth)} onPost={post} onVote={vote} onDelete={remove}
    />
  );
}
