import { useEffect, useState } from "react";
import { getTasks, getStats, createTask, updateTask, deleteTask } from "./api";

const COLUMNS = ["To Do", "In Progress", "Done"];
const PRIORITIES = ["Low", "Medium", "High"];
const EMPTY = { title: "", description: "", priority: "Medium", status: "To Do", dueDate: "" };
const toInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");
const toShow = (d) => new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const isOverdue = (t) => t.dueDate && t.status !== "Done" && new Date(t.dueDate) < new Date(new Date().setHours(0, 0, 0, 0));

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ todo: 0, inProgress: 0, done: 0, overdue: 0 });
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [priority, setPriority] = useState("All");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const [list, s] = await Promise.all([getTasks(priority, search), getStats()]);
      setTasks(list);
      setStats(s);
    } catch {
      setError("Could not reach the server. Is the backend running?");
    }
  };

  useEffect(() => { load(); }, [priority, search]);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const body = { ...form, dueDate: form.dueDate || null };
    try {
      editingId ? await updateTask(editingId, body) : await createTask(body);
      setForm(EMPTY);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const onEdit = (t) => {
    setEditingId(t._id);
    setForm({ title: t.title, description: t.description || "", priority: t.priority, status: t.status, dueDate: toInput(t.dueDate) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const onDelete = async (id) => {
    if (!confirm("Delete this task?")) return;
    await deleteTask(id);
    load();
  };

  const move = async (t, dir) => {
    const next = COLUMNS[COLUMNS.indexOf(t.status) + dir];
    if (!next) return;
    await updateTask(t._id, { status: next });
    load();
  };

  const cancelEdit = () => { setEditingId(null); setForm(EMPTY); setError(""); };

  return (
    <main className="wrap">
      <header className="top">
        <h1>Task Manager</h1>
        <ul className="summary">
          <li><b>{stats.todo}</b> to do</li>
          <li><b>{stats.inProgress}</b> in progress</li>
          <li><b>{stats.done}</b> done</li>
          <li className={stats.overdue ? "late" : ""}><b>{stats.overdue}</b> overdue</li>
        </ul>
      </header>

      <form className="card" onSubmit={onSubmit}>
        <h2>{editingId ? "Edit task" : "New task"}</h2>
        <div className="grid">
          <label className="wide">Title<input name="title" value={form.title} onChange={onChange} placeholder="e.g. Finish API documentation" required /></label>
          <label className="wide">Description<textarea name="description" rows="2" value={form.description} onChange={onChange} placeholder="Details, links, acceptance criteria..." /></label>
          <label>Priority
            <select name="priority" value={form.priority} onChange={onChange}>{PRIORITIES.map((p) => <option key={p}>{p}</option>)}</select>
          </label>
          <label>Status
            <select name="status" value={form.status} onChange={onChange}>{COLUMNS.map((c) => <option key={c}>{c}</option>)}</select>
          </label>
          <label>Due date<input type="date" name="dueDate" value={form.dueDate} onChange={onChange} /></label>
        </div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button className="primary" type="submit">{editingId ? "Save changes" : "Add task"}</button>
          {editingId && <button type="button" onClick={cancelEdit}>Cancel</button>}
        </div>
      </form>

      <div className="bar">
        <input type="search" placeholder="Search tasks by title" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Filter by priority">
          <option value="All">All priorities</option>
          {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      <section className="board">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col);
          return (
            <div className="col" key={col}>
              <h3>{col} <span>{items.length}</span></h3>
              {items.length === 0 && <p className="empty">Nothing here.</p>}
              {items.map((t) => (
                <article className={`task p-${t.priority}`} key={t._id}>
                  <div className="row">
                    <strong>{t.title}</strong>
                    <span className="tag">{t.priority}</span>
                  </div>
                  {t.description && <p className="desc">{t.description}</p>}
                  {t.dueDate && <p className={`due ${isOverdue(t) ? "late" : ""}`}>{isOverdue(t) ? "Overdue: " : "Due "}{toShow(t.dueDate)}</p>}
                  <div className="btns">
                    <button onClick={() => move(t, -1)} disabled={col === COLUMNS[0]} aria-label="Move back">Back</button>
                    <button onClick={() => move(t, 1)} disabled={col === COLUMNS[2]} aria-label="Move forward">Next</button>
                    <button onClick={() => onEdit(t)}>Edit</button>
                    <button className="danger" onClick={() => onDelete(t._id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </section>
    </main>
  );
}
