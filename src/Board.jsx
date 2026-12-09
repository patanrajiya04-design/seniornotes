import { useMemo, useState } from "react";
import { BRANCHES, TYPES, filterNotes, sortNotes, topics, years, validate, ago } from "./logic.js";

export default function Board({ user, loading, notes, myVotes, error, onSignIn, onSignOut, onPost, onVote, onDelete }) {
  const [f, setF] = useState({ type: "", topic: "", branch: "", year: "", q: "" });
  const [sort, setSort] = useState("top");
  const [writing, setWriting] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value, ...(k === "type" ? { topic: "" } : {}) }));
  const shown = useMemo(() => sortNotes(filterNotes(notes, f), sort), [notes, f, sort]);
  const topicList = useMemo(() => topics(notes, f.type), [notes, f.type]);
  const active = ["type", "topic", "branch", "year", "q"].filter((k) => f[k]).length;
  const label = f.type === "tip" ? "Subject" : f.type === "interview" ? "Company" : "Company or subject";

  return (
    <div className="page">
      <header className="bar">
        <div>
          <h1>Senior<span>notes</span></h1>
          <p>What seniors wish they had known before placements and exams.</p>
        </div>
        <div className="who">
          {user ? (<><span>{user.displayName}</span><button className="link" onClick={onSignOut}>Sign out</button></>)
            : loading ? null : <button className="link" onClick={onSignIn}>Sign in with Google</button>}
        </div>
      </header>

      <div className="layout">
        <aside className="filters">
          <button className="toggle" onClick={() => setFiltersOpen((o) => !o)} aria-expanded={filtersOpen}>
            Filters{active ? ` (${active})` : ""}
          </button>
          <div className={filtersOpen ? "fields open" : "fields"}>
            <label>Search<input value={f.q} onChange={set("q")} placeholder="Words in a note" /></label>
            <label>Type
              <select value={f.type} onChange={set("type")}>
                <option value="">All</option>
                {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            <label>{label}
              <select value={f.topic} onChange={set("topic")}>
                <option value="">All</option>
                {topicList.map(([t, n]) => <option key={t} value={t}>{t} ({n})</option>)}
              </select>
            </label>
            <label>Branch
              <select value={f.branch} onChange={set("branch")}>
                <option value="">All</option>
                {BRANCHES.map((b) => <option key={b}>{b}</option>)}
              </select>
            </label>
            <label>Passing-out year
              <select value={f.year} onChange={set("year")}>
                <option value="">All</option>
                {years(notes).map((y) => <option key={y}>{y}</option>)}
              </select>
            </label>
            {active > 0 && <button className="link" onClick={() => setF({ type: "", topic: "", branch: "", year: "", q: "" })}>Clear filters</button>}
          </div>
        </aside>

        <main className="feed">
          <div className="feed-top">
            <button className="share" onClick={() => (user ? setWriting(true) : onSignIn())}>
              {user ? "Share a note" : "Sign in to share a note"}
            </button>
            <div className="sort" role="group" aria-label="Sort notes">
              <button aria-pressed={sort === "top"} onClick={() => setSort("top")}>Top</button>
              <button aria-pressed={sort === "new"} onClick={() => setSort("new")}>Newest</button>
            </div>
          </div>
          {error && <p className="err">{error}</p>}
          <p className="count">{shown.length} note{shown.length === 1 ? "" : "s"}</p>

          {shown.length === 0 && (
            <p className="empty">{notes.length === 0 ? "No notes yet. Be the first senior to share one." : "No notes match these filters. Clear a filter to see more."}</p>
          )}
          {shown.map((n) => (
            <Note key={n.id} n={n} voted={myVotes.has(n.id)} mine={user && n.authorId === user.uid}
              onVote={() => onVote(n)} onDelete={() => onDelete(n)} />
          ))}
        </main>
      </div>

      {writing && <Write onClose={() => setWriting(false)} onPost={onPost} />}
    </div>
  );
}

function Note({ n, voted, mine, onVote, onDelete }) {
  const [open, setOpen] = useState(false);
  const long = n.body.length > 220;
  return (
    <article className="note">
      <button className={"vote" + (voted ? " on" : "")} onClick={onVote} aria-pressed={voted}
        aria-label={voted ? `Remove upvote, ${n.upvotes} upvotes` : `Upvote, ${n.upvotes} upvotes`}>
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M9 3l6 8H3z" fill="currentColor" /></svg>
        <b>{n.upvotes}</b>
      </button>
      <div className="content">
        <p className="meta">
          <span className={"kind " + n.type}>{n.type === "tip" ? "Tip" : "Interview"}</span>
          {n.topic}{n.role ? `, ${n.role}` : ""} · {n.branch} · batch of {n.year}
        </p>
        <h2>{n.title}</h2>
        <p className="body">{open || !long ? n.body : n.body.slice(0, 220).trimEnd() + "…"}</p>
        {long && <button className="link" onClick={() => setOpen(!open)}>{open ? "Show less" : "Read more"}</button>}
        <p className="sign">
          {n.authorName}, {ago(n.createdAt)}
          {mine && <button className="link del" onClick={onDelete}>Delete</button>}
        </p>
      </div>
    </article>
  );
}

function Write({ onClose, onPost }) {
  const [d, setD] = useState({ type: "interview", topic: "", role: "", title: "", body: "", branch: "", year: "" });
  const [errs, setErrs] = useState({});
  const [busy, setBusy] = useState(false);
  const [fail, setFail] = useState("");
  const set = (k) => (e) => setD((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const found = validate(d);
    setErrs(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try { await onPost(d); onClose(); } catch { setFail("Could not post. Check your connection and try again."); setBusy(false); }
  }

  const Err = ({ k }) => (errs[k] ? <span className="field-err">{errs[k]}</span> : null);
  return (
    <div className="sheet-bg" onClick={onClose}>
      <form className="sheet" onClick={(e) => e.stopPropagation()} onSubmit={submit} noValidate>
        <h2>Share a note</h2>
        <div className="seg" role="group" aria-label="Type">
          {Object.entries(TYPES).map(([k, v]) => (
            <button type="button" key={k} aria-pressed={d.type === k} onClick={() => setD((x) => ({ ...x, type: k }))}>{v}</button>
          ))}
        </div>
        <label>{d.type === "tip" ? "Subject" : "Company"}<input value={d.topic} onChange={set("topic")} maxLength={40} placeholder={d.type === "tip" ? "e.g. DBMS" : "e.g. Google"} /><Err k="topic" /></label>
        {d.type === "interview" && <label>Role (optional)<input value={d.role} onChange={set("role")} maxLength={40} placeholder="e.g. SDE intern" /></label>}
        <label>Title<input value={d.title} onChange={set("title")} maxLength={100} placeholder="One line that sums it up" /><Err k="title" /></label>
        <label>Your note<textarea rows={6} value={d.body} onChange={set("body")} maxLength={3000} placeholder={d.type === "tip" ? "What should juniors do, and why does it work?" : "Rounds, questions asked, what you would do differently"} /><Err k="body" /></label>
        <div className="two">
          <label>Branch<select value={d.branch} onChange={set("branch")}><option value="">Pick</option>{BRANCHES.map((b) => <option key={b}>{b}</option>)}</select><Err k="branch" /></label>
          <label>Passing-out year<input value={d.year} onChange={set("year")} inputMode="numeric" maxLength={4} placeholder="2025" /><Err k="year" /></label>
        </div>
        {fail && <p className="err">{fail}</p>}
        <div className="row">
          <button type="button" className="link" onClick={onClose}>Cancel</button>
          <button className="share" disabled={busy}>{busy ? "Posting…" : "Post note"}</button>
        </div>
      </form>
    </div>
  );
}
