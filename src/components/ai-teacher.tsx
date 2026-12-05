"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot, Send, Sparkles, User, Trash2, GraduationCap,
  BookOpen, Lightbulb, Languages, Loader2
} from "lucide-react";

type Message = { role: "user" | "assistant"; content: string };

const suggestions = [
  "Explain photosynthesis step by step",
  "Teach me Newton's laws with examples",
  "Explain the human heart in simple Hindi",
  "Create a 7-day study strategy for exams",
];

export default function AITeacher({ studentName }: { studentName: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("Hinglish");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    fetch("/api/chat-sessions").then(r => r.json()).then(data => {
      if (data.session) {
        setSessionId(data.session.id);
        setMessages((data.session.messages || []).map((m: any) => ({
          role: m.role === "user" ? "user" : "assistant",
          content: m.content
        })));
      }
    }).catch(() => {});
  }, []);

  async function sendMessage(text = input) {
    const question = text.trim();
    if (!question || loading) return;

    const previous = messages;
    setInput("");
    setError("");
    setMessages((current) => [...current, { role: "user", content: question }]);
    setLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: question,
          history: previous.slice(-12),
          language,
          sessionId: sessionId || undefined,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");

      if (data.sessionId) setSessionId(data.sessionId);
      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setMessages((current) => current.slice(0, -1));
      setInput(question);
    } finally {
      setLoading(false);
    }
  }

  function clearChat() {
    if (loading) return;
    setMessages([]);
    setSessionId(null);
    setError("");
  }

  return (
    <div className="teacher-page">
      <div className="teacher-top">
        <div className="teacher-heading">
          <div className="teacher-icon"><Bot size={25} /></div>
          <div>
            <h1>AI Personal Teacher</h1>
            <p>Your personal learning companion · Powered by Gemini</p>
          </div>
        </div>
        <div className="teacher-actions">
          <div className="language-select">
            <Languages size={16} />
            <select value={language} onChange={(e) => setLanguage(e.target.value)}>
              <option value="Hinglish">Hinglish</option>
              <option value="Hindi">Hindi</option>
              <option value="English">English</option>
            </select>
          </div>
          <button className="clear-chat" onClick={clearChat} disabled={loading}>
            <Trash2 size={16} /> Clear
          </button>
        </div>
      </div>

      <div className="teacher-chat">
        {messages.length === 0 ? (
          <div className="teacher-welcome">
            <div className="welcome-orb"><GraduationCap size={38} /></div>
            <span className="teacher-eyebrow"><Sparkles size={14} /> YOUR AI LEARNING PARTNER</span>
            <h2>Hey {studentName || "Student"}!<br /><span>What shall we learn today?</span></h2>
            <p>Ask any academic question. I can explain concepts, solve problems, identify misconceptions and help you prepare for exams.</p>
            <div className="suggestion-grid">
              {suggestions.map((item, index) => (
                <button key={item} className="suggestion-card" onClick={() => sendMessage(item)}>
                  {index === 0 ? <BookOpen /> : index === 1 ? <Lightbulb /> : index === 2 ? <GraduationCap /> : <Sparkles />}
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="message-list">
            {messages.map((message, index) => (
              <div className={`message-row ${message.role}`} key={index}>
                <div className="message-avatar">
                  {message.role === "assistant" ? <Bot size={19} /> : <User size={19} />}
                </div>
                <div className="message-bubble">
                  <div className="message-author">{message.role === "assistant" ? "EduMind Teacher" : "You"}</div>
                  <div className="message-content">{message.content}</div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="message-row assistant">
                <div className="message-avatar"><Bot size={19} /></div>
                <div className="message-bubble typing-bubble">
                  <Loader2 className="spin" size={18} /> Thinking and preparing your lesson...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {error && <div className="teacher-error">{error}</div>}

      <form className="teacher-composer" onSubmit={(e) => { e.preventDefault(); sendMessage(); }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
            }
          }}
          placeholder="Ask your teacher anything... (Enter to send)"
          rows={2}
          maxLength={4000}
          disabled={loading}
        />
        <button type="submit" disabled={!input.trim() || loading} aria-label="Send message">
          {loading ? <Loader2 className="spin" /> : <Send size={19} />}
        </button>
      </form>
      <p className="teacher-disclaimer">AI can make mistakes. Verify important academic information with trusted study materials.</p>
    </div>
  );
}
