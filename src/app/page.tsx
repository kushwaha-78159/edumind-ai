import Link from "next/link";
import {
  ArrowRight, Brain, BookOpen, FileText, Target,
  CalendarDays, Network, Sparkles, GraduationCap, ShieldCheck
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "AI Personal Teacher",
    desc: "Ask questions and understand difficult topics with step-by-step AI explanations.",
    tag: "Try it now",
    href: "/teacher",
  },
  {
    icon: FileText,
    title: "Smart PDF Intelligence",
    desc: "Understand study documents, extract important concepts and learn faster.",
    tag: "Coming soon",
    href: "/register",
  },
  {
    icon: Target,
    title: "Adaptive AI Exams",
    desc: "Practice questions designed around your learning level and exam goals.",
    tag: "Coming soon",
    href: "/register",
  },
  {
    icon: Network,
    title: "Knowledge Graph",
    desc: "Discover connections between subjects, concepts and topics.",
    tag: "Coming soon",
    href: "/register",
  },
  {
    icon: CalendarDays,
    title: "Smart Study Planner",
    desc: "Organize your study time with a personalized learning plan.",
    tag: "Coming soon",
    href: "/register",
  },
  {
    icon: BookOpen,
    title: "Learning Analytics",
    desc: "Track progress, identify weak topics and improve your preparation.",
    tag: "Coming soon",
    href: "/register",
  },
];

export default function HomePage() {
  return (
    <main className="public-home">
      <nav className="public-nav">
        <Link href="/" className="public-brand">
          <span className="public-brand-icon">E</span>
          EduMind <span>AI</span>
        </Link>

        <div className="public-nav-links">
          <a href="#features">Features</a>
          <a href="#about">About</a>
          <Link href="/login" className="nav-login">Login</Link>
          <Link href="/register" className="nav-signup">Get Started <ArrowRight size={15} /></Link>
        </div>
      </nav>

      <section className="public-hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />

        <div className="hero-content">
          <div className="hero-label"><Sparkles size={14} /> AI-POWERED PERSONAL LEARNING PLATFORM</div>
          <h1>Learn smarter.<br /><span>Grow faster.</span></h1>
          <p>
            Meet your personal AI learning companion. Understand complex concepts,
            practice smarter and build confidence — all in one place.
          </p>

          <div className="hero-buttons">
            <Link href="/teacher" className="hero-primary">
              Try AI Teacher Free <ArrowRight size={17} />
            </Link>
            <Link href="/register" className="hero-secondary">
              Create Account
            </Link>
          </div>

          <div className="hero-trust">
            <span><ShieldCheck size={15} /> Explore before signing up</span>
            <span><GraduationCap size={15} /> Built for students</span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="visual-orbit orbit-one" />
          <div className="visual-orbit orbit-two" />
          <div className="visual-core">
            <div className="core-inner"><Brain size={64} /></div>
            <span>EduMind AI</span>
            <small>Your learning companion</small>
          </div>
          <div className="floating-card float-card-one">
            <Sparkles size={17} /><span>AI Teacher</span><small>Ready to help</small>
          </div>
          <div className="floating-card float-card-two">
            <Target size={17} /><span>Smart Learning</span><small>Personalized growth</small>
          </div>
          <div className="floating-card float-card-three">
            <BookOpen size={17} /><span>Learn anything</span><small>One question at a time</small>
          </div>
        </div>
      </section>

      <section className="public-features" id="features">
        <div className="section-heading">
          <span>THE LEARNING EXPERIENCE</span>
          <h2>Everything you need to <em>learn better</em></h2>
          <p>Explore the tools designed to make learning more personal, effective and engaging.</p>
        </div>

        <div className="public-feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Link href={feature.href} className="public-feature-card" key={feature.title}>
                <div className="feature-icon"><Icon size={23} /></div>
                <span className="feature-number">0{index + 1}</span>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
                <div className="feature-link">
                  {feature.tag} <ArrowRight size={15} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="public-cta" id="about">
        <div>
          <span>YOUR JOURNEY STARTS HERE</span>
          <h2>Curiosity is the beginning<br />of every great achievement.</h2>
          <p>Try the AI Teacher first. Create an account whenever you are ready to save your learning journey.</p>
        </div>
        <Link href="/teacher" className="hero-primary">Start learning <ArrowRight size={17} /></Link>
      </section>

      <footer className="public-footer">
        <Link href="/" className="public-brand"><span className="public-brand-icon">E</span> EduMind <span>AI</span></Link>
        <p>Learn with curiosity. Grow with intelligence.</p>
        <div><Link href="/login">Login</Link><Link href="/register">Sign Up</Link></div>
      </footer>
    </main>
  );
}
