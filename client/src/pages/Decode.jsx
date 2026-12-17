import { useState } from "react";
import { Link } from "react-router-dom";
import { entriesApi, errorsApi } from "../api/api";

const TECHNOLOGIES = ["Node.js", "MongoDB", "React", "Express", "JavaScript", "Python", "Java", "Other"];
const EMPTY_EXPLANATION = { meaning: "", likelyCause: "", howToFix: "" };

export default function Decode() {
  const [errorMessage, setErrorMessage] = useState("");
  const [technology, setTechnology] = useState("Node.js");
  const [explanation, setExplanation] = useState(null);
  const [tags, setTags] = useState("");
  const [decoding, setDecoding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleDecode() {
    setError("");
    setSuccess("");

    if (!errorMessage.trim()) {
      setError("Paste an error message first.");
      return;
    }

    setDecoding(true);
    try {
      const result = await errorsApi.explain({ errorMessage, technology });
      setExplanation(result);
    } catch (err) {
      setError(err.response?.data?.message || "Could not reach the server.");
      if (err.response?.status === 503) {
        setExplanation(EMPTY_EXPLANATION);
      }
    } finally {
      setDecoding(false);
    }
  }

  async function handleSave() {
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      await entriesApi.create({
        errorMessage,
        technology,
        explanation,
        tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
        status: "Not solved",
      });
      setSuccess("Saved to your notebook.");
      setErrorMessage("");
      setExplanation(null);
      setTags("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not save the entry.");
    } finally {
      setSaving(false);
    }
  }

  function updateExplanation(field, value) {
    setExplanation({ ...explanation, [field]: value });
  }

  return (
    <div className="page">
      <h1>Decode an error</h1>

      <textarea
        rows={6}
        placeholder="Paste your error message here"
        value={errorMessage}
        onChange={(e) => setErrorMessage(e.target.value)}
        maxLength={5000}
      />

      <select value={technology} onChange={(e) => setTechnology(e.target.value)}>
        {TECHNOLOGIES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

      <button onClick={handleDecode} disabled={decoding}>
        {decoding ? "Decoding..." : "Decode"}
      </button>
      <button onClick={() => setExplanation(EMPTY_EXPLANATION)} disabled={decoding}>
        Write notes myself
      </button>

      {error && <p className="error">{error}</p>}
      {success && (
        <p className="success">
          {success} <Link to="/notebook">Open notebook</Link>
        </p>
      )}

      {explanation && (
        <div className="explanation">
          <h2>Explanation</h2>
          <label>What it means</label>
          <textarea rows={3} value={explanation.meaning} onChange={(e) => updateExplanation("meaning", e.target.value)} />
          <label>Likely cause</label>
          <textarea rows={3} value={explanation.likelyCause} onChange={(e) => updateExplanation("likelyCause", e.target.value)} />
          <label>How to fix</label>
          <textarea rows={3} value={explanation.howToFix} onChange={(e) => updateExplanation("howToFix", e.target.value)} />
          <input
            placeholder="Tags, separated by commas (e.g. login, database)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save to notebook"}
          </button>
        </div>
      )}
    </div>
  );
}