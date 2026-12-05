"use client";

import { useState } from "react";
import { Mic, MicOff, Volume2 } from "lucide-react";

export default function VoiceTutor() {
  const [listening, setListening] = useState(false);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);

  function listen() {
    const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Speech) {
      setAnswer("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }

    const recognition = new Speech();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setQuestion(text);
    };
    recognition.start();
  }

  async function ask() {
    if (!question.trim()) return;
    setBusy(true);
    setAnswer("");

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question, language: "Hinglish" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setAnswer(data.reply);
    } catch (error) {
      setAnswer(error instanceof Error ? error.message : "Could not get answer.");
    } finally {
      setBusy(false);
    }
  }

  function speak() {
    if (!answer || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(answer);
    utterance.lang = "hi-IN";
    window.speechSynthesis.speak(utterance);
  }

  return (
    <section className="module-card">
      <h2>Voice Tutor</h2>
      <p>Speak your question and listen to your AI teacher.</p>
      <button onClick={listen} disabled={listening}>
        {listening ? <MicOff size={17} /> : <Mic size={17} />}
        {listening ? "Listening..." : "Start speaking"}
      </button>
      <textarea className="module-input" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Your spoken question will appear here..." />
      <button onClick={ask} disabled={busy || !question.trim()}>{busy ? "Thinking..." : "Ask AI Teacher"}</button>
      {answer && <div className="module-answer"><p>{answer}</p><button onClick={speak}><Volume2 size={17} /> Listen to answer</button></div>}
    </section>
  );
}
