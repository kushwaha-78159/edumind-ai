import Link from "next/link";
import {
  ArrowUpRight, BrainCircuit, BookOpen, FileText, Target,
  Clock3, Flame, Sparkles, CalendarDays, ChevronRight,
  CircleCheck, Play, TrendingUp
} from "lucide-react";

const features = [
  { title: "AI Personal Teacher", desc: "Ask anything and learn concepts step by step.", href: "/teacher", icon: BrainCircuit, color: "violet", tag: "AI TUTOR" },
  { title: "Smart PDF Intelligence", desc: "Understand your notes and get source-based answers.", href: "/documents", icon: FileText, color: "blue", tag: "DOCUMENT AI" },
  { title: "Adaptive Exams", desc: "Practice questions that adapt to your performance.", href: "/exams", icon: BookOpen, color: "orange", tag: "SMART TESTS" },
  { title: "Knowledge Graph", desc: "Discover strong and weak topics visually.", href: "/knowledge-graph", icon: Target, color: "green", tag: "YOUR MASTERY" },
];

export default function DashboardPage() {
  return (
    <div className="dashboard-content">
      <header className="topbar">
        <div>
          <p className="eyebrow">SATURDAY, DECEMBER 5, 2026</p>
          <h1>Your Learning Dashboard</h1>
        </div>
        <Link href="/teacher" className="top-action"><Sparkles size={17} /> Ask AI Teacher</Link>
      </header>

      <section className="welcome-banner">
        <div className="welcome-copy">
          <span className="welcome-tag"><Sparkles size={14} /> YOUR AI LEARNING COMPANION</span>
          <h2>Learn better. Think deeper.<br /><span>Achieve more.</span></h2>
          <p>Your personal AI-powered learning space. Understand concepts, practice smarter and track your progress.</p>
          <Link href="/teacher" className="primary-button">Start learning <ArrowUpRight size={17} /></Link>
        </div>
        <div className="welcome-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="art-core"><BrainCircuit size={66} /></div>
          <div className="float-chip chip-one"><Sparkles size={15} /> AI Powered</div>
          <div className="float-chip chip-two"><BookOpen size={15} /> Learn daily</div>
        </div>
      </section>

      <section className="stats-grid">
        {[
          { label: "Study time", value: "0 hrs", note: "Start your first session", icon: Clock3, color: "violet" },
          { label: "Topics mastered", value: "0", note: "Your progress starts here", icon: Target, color: "green" },
          { label: "Tests completed", value: "0", note: "Practice makes progress", icon: BookOpen, color: "orange" },
          { label: "Study streak", value: "0 days", note: "Build your daily habit", icon: Flame, color: "pink" },
        ].map((stat) => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.color}`}><stat.icon size={20} /></div>
            <p>{stat.label}</p>
            <h3>{stat.value}</h3>
            <small>{stat.note}</small>
          </div>
        ))}
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR AI TOOLKIT</p><h2>Explore learning tools</h2></div>
          <span className="section-caption">Choose where to begin <ChevronRight size={15} /></span>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <Link href={feature.href} className="feature-card" key={feature.title}>
              <div className={`feature-icon ${feature.color}`}><feature.icon size={23} /></div>
              <span className="feature-tag">{feature.tag}</span>
              <h3>{feature.title}</h3>
              <p>{feature.desc}</p>
              <span className="feature-link">Explore tool <ArrowUpRight size={16} /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bottom-grid">
        <div className="panel-card">
          <div className="section-heading compact">
            <div><p className="eyebrow">STAY CONSISTENT</p><h2>Today's study plan</h2></div>
            <Link href="/planner" className="text-link">View planner <ArrowUpRight size={15} /></Link>
          </div>
          <div className="empty-state">
            <div className="empty-icon"><CalendarDays size={25} /></div>
            <strong>Your study journey begins today</strong>
            <p>Create a personalized plan based on your subjects and exam date.</p>
            <Link href="/planner" className="secondary-button">Create study plan</Link>
          </div>
        </div>

        <div className="panel-card">
          <div className="section-heading compact">
            <div><p className="eyebrow">KEEP GOING</p><h2>Recent activity</h2></div>
          </div>
          <div className="empty-state activity-empty">
            <div className="empty-icon"><TrendingUp size={25} /></div>
            <strong>No activity yet</strong>
            <p>Your lessons, quizzes and learning progress will appear here.</p>
            <Link href="/exams" className="text-link">Try your first quiz <ChevronRight size={15} /></Link>
          </div>
        </div>
      </section>

      <footer className="dashboard-footer">
        <span><CircleCheck size={14} /> Your learning workspace is ready</span>
        <span>Made for curious minds <Sparkles size={14} /></span>
      </footer>
    </div>
  );
}
