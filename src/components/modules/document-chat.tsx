"use client";
import { useState } from "react";

export default function DocumentChat({ documentId, title }: { documentId: string; title: string }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function ask(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim() || busy) return;
    setBusy(true); setError(""); setAnswer("");
    try {
      const res = await fetch(`/api/documents/${documentId}/ask`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Request failed");
      setAnswer(data.answer);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally { setBusy(false); }
  }

  return <main className="module-page">
    <div className="module-header"><div><a className="module-back" href="/documents">← Back to documents</a><h1>Ask AI about your document</h1><p>{title}</p></div></div>
    <section className="module-card">
      <form onSubmit={ask}>
        <label>Your question</label>
        <textarea className="module-input" rows={4} value={question} onChange={e => setQuestion(e.target.value)} placeholder="Ask a question based on this PDF or document..." />
        <button disabled={busy || !question.trim()}>{busy ? "Reading document..." : "Ask EduMind AI"}</button>
      </form>
      {error && <p className="module-error">{error}</p>}
      {answer && <div className="module-question"><h3>AI answer</h3><p style={{whiteSpace:"pre-wrap"}}>{answer}</p></div>}
      <small>Answers are grounded in extracted document text. Scanned PDFs require OCR before they can be understood.</small>
    </section>
  </main>;
}
