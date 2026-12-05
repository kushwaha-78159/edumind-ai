"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ModuleName = "documents" | "exams" | "planner" | "knowledge-graph" | "profile" | "analytics" | "admin";

export default function Workspace({ module }: { module: ModuleName }) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<any>(null);

  const [subject, setSubject] = useState("Biology");
  const [topic, setTopic] = useState("Human Physiology");
  const [difficulty, setDifficulty] = useState("Medium");
  const [count, setCount] = useState(5);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [planTitle, setPlanTitle] = useState("My Study Plan");
  const [taskTitle, setTaskTitle] = useState("Revise important concepts");
  const [taskDate, setTaskDate] = useState(new Date().toISOString().slice(0, 16));
  const [taskDuration, setTaskDuration] = useState(60);
  const [name, setName] = useState("");
  const [className, setClassName] = useState("12");
  const [board, setBoard] = useState("CBSE");
  const [dailyMinutes, setDailyMinutes] = useState(120);
  const [graph, setGraph] = useState<any>(null);

  const titles: Record<ModuleName, string> = {
    documents: "Smart PDF Intelligence",
    exams: "AI Exam Generator",
    planner: "Personal Study Planner",
    "knowledge-graph": "Knowledge Graph",
    profile: "Student Profile",
    analytics: "Learning Analytics",
    admin: "Admin Dashboard",
  };

  async function load() {
    setLoading(true);
    setError("");

    const endpoint: Record<ModuleName, string> = {
      documents: "/api/documents",
      exams: "/api/quizzes/generate",
      planner: "/api/planner",
      "knowledge-graph": "/api/knowledge",
      profile: "/api/profile",
      analytics: "/api/analytics",
      admin: "/api/admin",
    };

    try {
      const response = await fetch(endpoint[module]);
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Could not load data");
      setData(json);

      if (module === "profile") {
        setName(json.user?.name || "");
        setClassName(json.profile?.className || "12");
        setBoard(json.profile?.board || "CBSE");
        setDailyMinutes(json.profile?.dailyStudyMins || 120);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Loading failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [module]);

  async function send(url: string, method: string, body?: any) {
    setBusy(true);
    setError("");
    try {
      const response = await fetch(url, {
        method,
        headers: body instanceof FormData ? undefined : { "Content-Type": "application/json" },
        body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "Request failed");
      setResult(json);
      await load();
      return json;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function generateQuiz() {
    const json = await send("/api/quizzes/generate", "POST", {
      subject, topic, difficulty, count,
    });
    if (json?.quiz) {
      setResult({ quiz: json.quiz });
      setAnswers({});
    }
  }

  async function submitQuiz() {
    if (!result?.quiz) return;
    const json = await send("/api/quizzes/attempt", "POST", {
      quizId: result.quiz.id,
      answers,
    });
    if (json) setResult({ review: json });
  }

  async function createPlan() {
    await send("/api/planner", "POST", {
      title: planTitle,
      tasks: [{
        title: taskTitle,
        subject,
        topic,
        scheduledAt: new Date(taskDate).toISOString(),
        duration: taskDuration,
      }],
    });
  }

  async function generateAutoPlan() {
    await send("/api/planner/generate", "POST", { days: 7 });
  }

  async function saveProfile() {
    await send("/api/profile", "PUT", {
      name, className, board, dailyStudyMins: dailyMinutes,
    });
  }

  async function generateGraph() {
    const json = await send("/api/knowledge", "POST", { subject, topic });
    if (json?.graph) setGraph(json.graph);
  }

  async function uploadFile(file?: File) {
    if (!file) return;
    const form = new FormData();
    form.append("file", file);
    await send("/api/documents", "POST", form);
  }

  const card = "module-card";
  const input = "module-input";

  return (
    <main className="module-page">
      <div className="module-header">
        <div>
          <Link href="/dashboard" className="module-back">← Back to Dashboard</Link>
          <h1>{titles[module]}</h1>
          <p>EduMind AI · Your personalized learning workspace</p>
        </div>
        <button className="module-refresh" onClick={load}>Refresh</button>
      </div>

      {error && <div className="module-error">{error}</div>}
      {loading && <div className={card}>Loading your workspace...</div>}

      {!loading && module === "documents" && (
        <>
          <section className={card}>
            <h2>Upload study material</h2>
            <p>PDF, TXT and Markdown · Maximum 10 MB</p>
            <input type="file" accept=".pdf,.txt,.md" onChange={(e) => uploadFile(e.target.files?.[0])} />
            {busy && <p>Processing document...</p>}
          </section>
          <section className={card}>
            <h2>Your documents</h2>
            {data?.documents?.length ? data.documents.map((doc: any) => (
              <div className="module-list-row" key={doc.id}>
                <div><strong>{doc.title}</strong><small>{doc.fileName} · {doc.status}</small><Link href={`/documents/${doc.id}`} className="text-link">Ask AI about this document →</Link></div>
                <button onClick={() => send("/api/documents", "DELETE", { id: doc.id })}>Delete</button>
              </div>
            )) : <p>No documents uploaded yet.</p>}
          </section>
        </>
      )}

      {!loading && module === "exams" && (
        <>
          <section className={card}>
            <h2>Create your adaptive AI exam</h2>
            <label>Subject<input className={input} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
            <label>Topic<input className={input} value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
            <label>Difficulty<select className={input} value={difficulty} onChange={(e) => setDifficulty(e.target.value)}><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
            <label>Questions<select className={input} value={count} onChange={(e) => setCount(Number(e.target.value))}>{[3,5,8,10,15].map(n => <option key={n}>{n}</option>)}</select></label>
            <button disabled={busy} onClick={generateQuiz}>{busy ? "Generating..." : "Generate AI Quiz"}</button>
          </section>

          {result?.quiz && (
            <section className={card}>
              <h2>{result.quiz.title}</h2>
              {result.quiz.questions.map((q: any, i: number) => (
                <div className="module-question" key={q.id}>
                  <strong>{i + 1}. {q.question}</strong>
                  {Array.isArray(q.options) && q.options.map((option: string) => (
                    <label className="module-option" key={option}>
                      <input type="radio" name={q.id} checked={answers[q.id] === option} onChange={() => setAnswers({ ...answers, [q.id]: option })} />
                      {option}
                    </label>
                  ))}
                </div>
              ))}
              <button disabled={busy} onClick={submitQuiz}>Submit answers</button>
            </section>
          )}

          {result?.review && (
            <section className={card}>
              <h2>Exam Result</h2>
              <h1>{Math.round(result.review.score)}%</h1>
              <p>Correct: {result.review.correct} · Incorrect: {result.review.incorrect}</p>
              {result.review.review.map((item: any, i: number) => (
                <div className="module-question" key={i}>
                  <strong>{item.question}</strong>
                  <p>{item.isCorrect ? "✓ Correct" : "✗ Incorrect"}</p>
                  <p>Correct answer: {item.correctAnswer}</p>
                  <small>{item.explanation}</small>
                </div>
              ))}
            </section>
          )}

          <section className={card}>
            <h2>Previous quizzes</h2>
            {data?.quizzes?.map((quiz: any) => (
              <div className="module-list-row" key={quiz.id}>
                <strong>{quiz.title}</strong><small>{quiz._count.questions} questions · {quiz._count.attempts} attempts</small>
              </div>
            ))}
          </section>
        </>
      )}

      {!loading && module === "planner" && (
        <>
          <section className={card}>
            <h2>Create a study task</h2><button disabled={busy} onClick={generateAutoPlan}>✨ Generate 7-day AI Study Plan</button>
            <label>Plan name<input className={input} value={planTitle} onChange={(e) => setPlanTitle(e.target.value)} /></label>
            <label>Task<input className={input} value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} /></label>
            <label>Subject<input className={input} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
            <label>Topic<input className={input} value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
            <label>Schedule<input className={input} type="datetime-local" value={taskDate} onChange={(e) => setTaskDate(e.target.value)} /></label>
            <label>Duration in minutes<input className={input} type="number" value={taskDuration} onChange={(e) => setTaskDuration(Number(e.target.value))} /></label>
            <button disabled={busy} onClick={createPlan}>Create Study Plan</button>
          </section>
          {data?.plans?.map((plan: any) => (
            <section className={card} key={plan.id}>
              <h2>{plan.title}</h2>
              {plan.tasks.map((task: any) => (
                <div className="module-list-row" key={task.id}>
                  <div><strong>{task.title}</strong><small>{task.subject} · {task.topic} · {task.duration} minutes</small></div>
                  <button onClick={() => send("/api/planner", "PATCH", { taskId: task.id, completed: task.status !== "COMPLETED" })}>{task.status === "COMPLETED" ? "Undo" : "Complete"}</button>
                </div>
              ))}
            </section>
          ))}
        </>
      )}

      {!loading && module === "knowledge-graph" && (
        <>
          <section className={card}>
            <h2>Explore concept connections</h2>
            <label>Subject<input className={input} value={subject} onChange={(e) => setSubject(e.target.value)} /></label>
            <label>Topic<input className={input} value={topic} onChange={(e) => setTopic(e.target.value)} /></label>
            <button disabled={busy} onClick={generateGraph}>Generate Knowledge Graph</button>
          </section>
          {graph?.concepts?.map((concept: any, i: number) => (
            <section className={card} key={i}>
              <h3>{concept.name}</h3>
              <p>{concept.description}</p>
              <small>Related: {concept.relatedTo?.join(", ")}</small>
            </section>
          ))}
          <section className={card}>
            <h2>Your topic mastery</h2>
            {data?.topics?.map((item: any) => (
              <div className="module-list-row" key={item.id}>
                <strong>{item.subject}: {item.topic}</strong>
                <span>{Math.round(item.mastery)}% · {item.level}</span>
              </div>
            ))}
          </section>
        </>
      )}

      {!loading && module === "profile" && (
        <section className={card}>
          <h2>Personal information</h2>
          <label>Full name<input className={input} value={name} onChange={(e) => setName(e.target.value)} /></label>
          <label>Class<input className={input} value={className} onChange={(e) => setClassName(e.target.value)} /></label>
          <label>Board<input className={input} value={board} onChange={(e) => setBoard(e.target.value)} /></label>
          <label>Daily study target (minutes)<input className={input} type="number" value={dailyMinutes} onChange={(e) => setDailyMinutes(Number(e.target.value))} /></label>
          <p>{data?.user?.email}</p>
          <button disabled={busy} onClick={saveProfile}>Save Profile</button>
        </section>
      )}

      {!loading && module === "analytics" && (
        <>
          <section className="module-stat-grid">
            {Object.entries(data?.stats || {}).map(([key, value]) => (
              <div className={card} key={key}><small>{key.replace(/[A-Z]/g, m => " " + m)}</small><h2>{String(value)}</h2></div>
            ))}
          </section>
          <section className={card}>
            <h2>Weak topics to revise</h2>
            {data?.weakTopics?.length ? data.weakTopics.map((item: any) => (
              <div className="module-list-row" key={item.id}>
                <strong>{item.subject}: {item.topic}</strong>
                <span>{Math.round(item.mastery)}% mastery · {item.mistakes} mistakes</span>
              </div>
            )) : <p>No weak topics detected yet. Complete some quizzes first.</p>}
          </section>
          <section className={card}>
            <h2>Recent learning activity</h2>
            {data?.activities?.map((activity: any) => (
              <div className="module-list-row" key={activity.id}>
                <strong>{activity.type}</strong><small>{activity.description}</small>
              </div>
            ))}
          </section>
        </>
      )}

      {!loading && module === "admin" && (
        <>
          <section className="module-stat-grid">
            {Object.entries(data?.stats || {}).map(([key, value]) => (
              <div className={card} key={key}><small>{key}</small><h2>{String(value)}</h2></div>
            ))}
          </section>
          <section className={card}>
            <h2>Registered students</h2>
            {data?.users?.map((u: any) => (
              <div className="module-list-row" key={u.id}>
                <div><strong>{u.name}</strong><small>{u.email}</small></div>
                <small>{u.role} · {u._count.quizzes} quizzes · {u._count.documents} docs</small>
              </div>
            ))}
          </section>
        </>
      )}

      {result?.document && <p className="module-success">Document uploaded successfully: {result.document.title}</p>}
      {busy && <p className="module-muted">Please wait...</p>}
    </main>
  );
}
