"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Sparkles, Eye, EyeOff, LoaderCircle } from "lucide-react";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const isRegister = mode === "register";
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [className, setClassName] = useState("");
  const [board, setBoard] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(isRegister ? { name, className, board } : {}),
          email,
          password,
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Something went wrong.");

      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-glow auth-glow-one" />
      <div className="auth-glow auth-glow-two" />
      <Link href="/" className="auth-brand">
        <span className="brand-icon"><GraduationCap size={24} /></span>
        <span>EduMind<span className="brand-ai"> AI</span></span>
      </Link>

      <section className="auth-card">
        <div className="auth-symbol"><Sparkles size={23} /></div>
        <p className="auth-eyebrow">{isRegister ? "START YOUR LEARNING JOURNEY" : "WELCOME BACK"}</p>
        <h1>{isRegister ? "Create your account" : "Welcome back!"}</h1>
        <p className="auth-description">
          {isRegister ? "Build better study habits with your personal AI learning companion." : "Sign in and continue your personalized learning journey."}
        </p>

        <form onSubmit={handleSubmit} className="auth-form">
          {isRegister && (
            <>
              <label>Full name</label>
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" required minLength={2} maxLength={60} autoComplete="name" />
              <div className="auth-two-fields">
                <div><label>Class / Grade</label><input value={className} onChange={(e) => setClassName(e.target.value)} placeholder="e.g. Class 12" /></div>
                <div><label>Board</label><input value={board} onChange={(e) => setBoard(e.target.value)} placeholder="e.g. CBSE" /></div>
              </div>
            </>
          )}
          <label>Email address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" />
          <label>Password</label>
          <div className="password-wrap">
            <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={isRegister ? "At least 8 characters" : "Enter your password"} required minLength={isRegister ? 8 : 1} maxLength={72} autoComplete={isRegister ? "new-password" : "current-password"} />
            <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          {error && <div className="auth-error" role="alert">{error}</div>}
          <button className="auth-submit" type="submit" disabled={loading}>
            {loading ? <><LoaderCircle size={17} className="spin" /> Please wait...</> : isRegister ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "New to EduMind AI?"}{" "}
          <Link href={isRegister ? "/login" : "/register"}>{isRegister ? "Sign in" : "Create an account"}</Link>
        </p>
        <p className="auth-secure">Your account is protected with encrypted password storage and a secure session.</p>
      </section>
      <p className="auth-footer">EDUMIND AI · LEARN WITHOUT LIMITS</p>
    </main>
  );
}
