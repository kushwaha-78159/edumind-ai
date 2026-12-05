import Link from "next/link";

const links = [
  ["AI Personal Teacher", "/teacher"],
  ["Smart PDF Intelligence", "/documents"],
  ["AI Exam Generator", "/exams"],
  ["Study Planner", "/planner"],
  ["Knowledge Graph", "/knowledge-graph"],
  ["Voice Tutor", "/voice-tutor"],
  ["Learning Analytics", "/analytics"],
  ["Student Profile", "/profile"],
];

export default function ModuleNavigation() {
  return (
    <nav className="module-navigation">
      {links.map(([label, href]) => (
        <Link href={href} key={href}>{label} →</Link>
      ))}
    </nav>
  );
}
