import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { entriesApi } from "../api/api";

export default function Notebook() {
  const [entries, setEntries] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState(null);

  const loadEntries = useCallback(async () => {
    setError("");
    setLoading(true);
    try {
      const filters = {};
      if (search.trim()) filters.search = search.trim();
      if (status) filters.status = status;
      setEntries(await entriesApi.list(filters));
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your notebook.");
    } finally {
      setLoading(false);
    }
  }, [search, status]);

  useEffect(() => {
    const timer = setTimeout(loadEntries, 300);
    return () => clearTimeout(timer);
  }, [loadEntries]);

  function startEdit(entry) {
    setEditingId(entry._id);
    setDraft({
      errorMessage: entry.errorMessage,
      technology: entry.technology,
      status: entry.status,
      tags: (entry.tags || []).join(", "),
      explanation: {
        meaning: entry.explanation?.meaning || "",
        likelyCause: entry.explanation?.likelyCause || "",
        howToFix: entry.explanation?.howToFix || "",
      },
    });
  }

  function cancelEdit() {
    setEditingId(null);
    setDraft(null);
  }

  async function saveEdit(id) {
    setError("");
    try {
      await entriesApi.update(id, {
        errorMessage: draft.errorMessage,
        technology: draft.technology,
        status: draft.status,
        explanation: draft.explanation,
        tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean),
      });
      cancelEdit();
      loadEntries();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your changes.");
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this entry?")) return;
    setError("");
    try {
      await entriesApi.remove(id);
      loadEntries();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete the entry.");
    }
  }

  function updateDraftExplanation(field, value) {
    setDraft({ ...draft, explanation: { ...draft.explanation, [field]: value } });
  }

  return (
    <div className="page">
      <h1>My notebook</h1>

      <input
        placeholder="Search errors or technology"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        <option value="Solved">Solved</option>
        <option value="Not solved">Not solved</option>
      </select>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading...</p>}
      {!loading && entries.length === 0 && (
        <p>
          No entries found. <Link to="/decode">Decode your first error</Link>
        </p>
      )}

      {entries.map((entry) =>
        editingId === entry._id ? (
          <div className="entry" key={entry._id}>
            <textarea rows={3} value={draft.errorMessage} onChange={(e) => setDraft({ ...draft, errorMessage: e.target.value })} />
            <input value={draft.technology} onChange={(e) => setDraft({ ...draft, technology: e.target.value })} />
            <select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="Not solved">Not solved</option>
              <option value="Solved">Solved</option>
            </select>
            <label>What it means</label>
            <textarea rows={2} value={draft.explanation.meaning} onChange={(e) => updateDraftExplanation("meaning", e.target.value)} />
            <label>Likely cause</label>
            <textarea rows={2} value={draft.explanation.likelyCause} onChange={(e) => updateDraftExplanation("likelyCause", e.target.value)} />
            <label>How to fix</label>
            <textarea rows={2} value={draft.explanation.howToFix} onChange={(e) => updateDraftExplanation("howToFix", e.target.value)} />
            <input placeholder="Tags, separated by commas" value={draft.tags} onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
            <button onClick={() => saveEdit(entry._id)}>Save changes</button>
            <button onClick={cancelEdit}>Cancel</button>
          </div>
        ) : (
          <div className="entry" key={entry._id}>
            <h3>{entry.technology} · {entry.status}</h3>
            <pre>{entry.errorMessage}</pre>
            {entry.explanation?.meaning && <p><strong>Meaning:</strong> {entry.explanation.meaning}</p>}
            {entry.explanation?.likelyCause && <p><strong>Likely cause:</strong> {entry.explanation.likelyCause}</p>}
            {entry.explanation?.howToFix && <p><strong>How to fix:</strong> {entry.explanation.howToFix}</p>}
            {entry.tags?.length > 0 && <p>Tags: {entry.tags.join(", ")}</p>}
            <small>Saved {new Date(entry.createdAt).toLocaleString()}</small>
            <div>
              <button onClick={() => startEdit(entry)}>Edit</button>
              <button onClick={() => handleDelete(entry._id)}>Delete</button>
            </div>
          </div>
        )
      )}
    </div>
  );
}