"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, BookOpen, FileText, BrainCircuit,
  Network, CalendarDays, ChartNoAxesCombined, Settings,
  GraduationCap, Sparkles, ShieldCheck
} from "lucide-react";

const groups = [
  {
    title: "LEARNING",
    links: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "AI Personal Teacher", href: "/teacher", icon: BrainCircuit },
      { label: "My Documents", href: "/documents", icon: FileText },
      { label: "Exams & Quizzes", href: "/exams", icon: BookOpen },
      { label: "Knowledge Graph", href: "/knowledge-graph", icon: Network },
      { label: "Voice Tutor", href: "/voice-tutor", icon: BrainCircuit },
    ],
  },
  {
    title: "PRODUCTIVITY",
    links: [
      { label: "Study Planner", href: "/planner", icon: CalendarDays },
      { label: "My Progress", href: "/analytics", icon: ChartNoAxesCombined },
      { label: "My Profile", href: "/profile", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sidebar">
      <Link href="/dashboard" className="brand">
        <span className="brand-icon"><GraduationCap size={24} /></span>
        <span>EduMind<span className="brand-ai"> AI</span></span>
      </Link>

      <div className="workspace-label">YOUR WORKSPACE</div>

      {groups.map((group) => (
        <div className="nav-group" key={group.title}>
          <p className="nav-heading">{group.title}</p>
          {group.links.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/");
            return (
              <Link key={href} href={href} className={`nav-link ${active ? "active" : ""}`}>
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {active && <span className="active-dot" />}
              </Link>
            );
          })}
        </div>
      ))}

      <div className="sidebar-bottom">
        <div className="upgrade-card">
          <Sparkles size={19} />
          <strong>Learn smarter with AI</strong>
          <p>Your personal learning journey starts here.</p>
        </div>
        <Link href="/admin" className="nav-link">
          <ShieldCheck size={18} />
          <span>Admin Panel</span>
        </Link>
        <Link href="/profile" className="nav-link">
          <Settings size={18} />
          <span>Settings & Profile</span>
        </Link>
        <div className="user-mini">
          <div className="avatar">AK</div>
          <div><strong>Student Account</strong><small>My learning space</small></div>
        </div>
      </div>
    </aside>
  );
}
