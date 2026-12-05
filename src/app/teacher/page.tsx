import Link from "next/link";
import AITeacher from "@/components/ai-teacher";

export default function TeacherPage() {
  return (
    <main className="teacher-shell">
      <nav className="teacher-nav">
        <Link href="/" className="teacher-brand">
          <span className="teacher-brand-icon">E</span>
          <span>EduMind<span className="brand-ai"> AI</span></span>
        </Link>

        <div className="teacher-nav-right">
          <Link href="/login" className="teacher-logout">Login</Link>
          <Link href="/register" className="teacher-signup">Sign Up</Link>
        </div>
      </nav>

      <AITeacher studentName="Student" />
    </main>
  );
}
