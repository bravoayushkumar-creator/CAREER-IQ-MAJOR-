import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AntigravityField, SpotlightTiltCard, MagneticWrap } from '../components/InteractiveMotion';
import {
  Sparkles,
  ArrowRight,
  Compass,
  Cpu,
  Zap,
  CheckCircle2,
  MousePointerClick
} from 'lucide-react';

const LOOP_STAGES = [
  {
    key: 'ANALYZE',
    color: 'text-blue-400 border-blue-500/40 bg-blue-500/10',
    activeRing: 'border-blue-400 bg-blue-500/20 text-blue-200 shadow-lg shadow-blue-500/20',
    title: '01. Parse Resume & GitHub Signals',
    summary: 'Extracts technical competencies from your PDF resume & public GitHub repositories with multi-factor ATS scoring.',
    metric: 'PDFBox + GitHub API Sync',
  },
  {
    key: 'IDENTIFY',
    color: 'text-indigo-400 border-indigo-500/40 bg-indigo-500/10',
    activeRing: 'border-indigo-400 bg-indigo-500/20 text-indigo-200 shadow-lg shadow-indigo-500/20',
    title: '02. Diagnose Exact Skill Gaps',
    summary: 'Compares verified skills against real industry benchmarks for your target career track and ranks priority gaps.',
    metric: 'Weighted Gap Matrix',
  },
  {
    key: 'LEARN',
    color: 'text-purple-400 border-purple-500/40 bg-purple-500/10',
    activeRing: 'border-purple-400 bg-purple-500/20 text-purple-200 shadow-lg shadow-purple-500/20',
    title: '03. Follow Adaptive Roadmap & Research',
    summary: 'Generates ordered study milestones alongside an AI Research Paper Assistant with flashcards & citations.',
    metric: 'Milestones + Flashcards',
  },
  {
    key: 'BUILD',
    color: 'text-emerald-400 border-emerald-500/40 bg-emerald-500/10',
    activeRing: 'border-emerald-400 bg-emerald-500/20 text-emerald-200 shadow-lg shadow-emerald-500/20',
    title: '04. Ship Gap-Closing Projects',
    summary: 'Builds portfolio project specs tailored to close your weakest technical gaps with an interactive AI mentor.',
    metric: 'Portfolio Proof',
  },
  {
    key: 'PRACTICE',
    color: 'text-amber-400 border-amber-500/40 bg-amber-500/10',
    activeRing: 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-lg shadow-amber-500/20',
    title: '05. Voice & Text Mock Interviews',
    summary: 'Evaluates your answers across 5 rubric dimensions with covered/missing points, ideal answers, and timing.',
    metric: '5-Criteria Rubric Grading',
  },
  {
    key: 'TRACK',
    color: 'text-cyan-400 border-cyan-500/40 bg-cyan-500/10',
    activeRing: 'border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-lg shadow-cyan-500/20',
    title: '06. Daily Streaks, Focus & Verified Jobs',
    summary: 'Maintains 30-day consistency heatmaps, Pomodoro focus sprints, ATS cover letters, and tracked job applications.',
    metric: '30-Day Heatmap + XP',
  },
  {
    key: 'RE-ANALYZE',
    color: 'text-sky-300 border-sky-500/40 bg-sky-500/10',
    activeRing: 'border-sky-400 bg-sky-500/25 text-white shadow-lg shadow-sky-500/25',
    title: '07. Real-Time Career Readiness Recalculation',
    summary: 'Every completed target, project, or mock updates your composite Career Readiness % and recommends the next move.',
    metric: 'Closed-Loop Intelligence',
  },
];

const MODULES = [
  { num: '01', title: 'Student Profile & Security', desc: 'JWT + BCrypt security, academic profile, target career calibration, and full AI assistant personalization.', accent: 'text-blue-400 bg-blue-500/15', spot: 'rgba(59, 130, 246, 0.22)' },
  { num: '02', title: 'Resume & ATS Enhancer', desc: 'PDF parsing, 5-part ATS scoring, missing keywords scan, version comparison, and AI bullet rewrites.', accent: 'text-indigo-400 bg-indigo-500/15', spot: 'rgba(99, 102, 241, 0.22)' },
  { num: '03', title: 'GitHub Code Analyzer', desc: 'Public repo sync, language heatmaps, AI README generator, code audits, and cold recruiter outreach pitches.', accent: 'text-purple-400 bg-purple-500/15', spot: 'rgba(168, 85, 247, 0.22)' },
  { num: '04', title: 'Skill Gap Intelligence', desc: 'Benchmark diagnostics comparing current proficiency vs target career expectations with instant upgrades.', accent: 'text-emerald-400 bg-emerald-500/15', spot: 'rgba(16, 185, 129, 0.22)' },
  { num: '05', title: 'Personalized Learning Roadmap', desc: 'Ordered prerequisite milestones with hour estimates, study resources, and readiness feedback sync.', accent: 'text-amber-400 bg-amber-500/15', spot: 'rgba(245, 158, 11, 0.22)' },
  { num: '06', title: 'AI Project Recommendations', desc: 'Custom portfolio project blueprints designed to close skill gaps plus an interactive AI project mentor.', accent: 'text-cyan-400 bg-cyan-500/15', spot: 'rgba(34, 211, 238, 0.22)' },
  { num: '07', title: 'AI Mock Interview Prep', desc: 'Voice & text technical/STAR interviews with rubric scoring, missing point alerts, and ideal model answers.', accent: 'text-rose-400 bg-rose-500/15', spot: 'rgba(244, 63, 94, 0.22)' },
  { num: '08', title: 'Daily Targets & 30-Day Streak', desc: 'AI daily plans, proof completion logs, 30-day consistency heatmap, quick presets, and Markdown export.', accent: 'text-orange-400 bg-orange-500/15', spot: 'rgba(249, 115, 22, 0.22)' },
  { num: '09', title: 'Gamification & Analytics', desc: 'Real-time XP progression, levels, achievement badges, and 4-pillar readiness analytics charts.', accent: 'text-teal-400 bg-teal-500/15', spot: 'rgba(20, 184, 166, 0.22)' },
  { num: '10', title: 'Research Paper Assistant', desc: 'PDF upload or text import for summaries, citations (APA/IEEE/BibTeX), flashcards, and study guides.', accent: 'text-sky-400 bg-sky-500/15', spot: 'rgba(56, 189, 248, 0.22)' },
  { num: '11', title: 'Job Market & Applied Tracker', desc: 'Verified company & startup portals, live role matching, PDF resume attach, and application tracking.', accent: 'text-lime-400 bg-lime-500/15', spot: 'rgba(132, 204, 22, 0.22)' },
  { num: '12', title: 'Cover Letter AI & Focus Timer', desc: 'ATS-matched cover letter studio, persistent Pomodoro focus sprints, and full-context AI mentor chat.', accent: 'text-fuchsia-400 bg-fuchsia-500/15', spot: 'rgba(217, 70, 239, 0.22)' },
];

export default function LandingPage() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const [activeStageIdx, setActiveStageIdx] = useState(0);
  const [loopPaused, setLoopPaused] = useState(false);

  // Parallax response for both mouse and touch movement
  const updateParallax = (clientX, clientY) => {
    const nx = (clientX / window.innerWidth - 0.5) * 2;
    const ny = (clientY / window.innerHeight - 0.5) * 2;
    setParallax({ x: nx, y: ny });
  };

  useEffect(() => {
    if (loopPaused) return undefined;
    const timer = setInterval(() => {
      setActiveStageIdx((i) => (i + 1) % LOOP_STAGES.length);
    }, 3200);
    return () => clearInterval(timer);
  }, [loopPaused]);

  const activeStage = LOOP_STAGES[activeStageIdx];

  return (
    <div
      onPointerMove={(e) => updateParallax(e.clientX, e.clientY)}
      onTouchMove={(e) => {
        const t = e.touches?.[0];
        if (t) updateParallax(t.clientX, t.clientY);
      }}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-blue-500 selection:text-white relative overflow-x-hidden"
    >
      {/* Interactive Mouse & Touch Antigravity Particle Canvas */}
      <AntigravityField />

      {/* Top Header / Navigation */}
      <header className="border-b border-slate-800/80 bg-slate-950/75 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center text-white font-extrabold text-lg shadow-lg shadow-blue-500/30">
              SF
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-white block leading-none">
                SKILLFORGE <span className="text-cyan-400 font-extrabold">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider">CAREER INTELLIGENCE PLATFORM</span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-300">
            <a href="#workflow" className="hover:text-cyan-400 transition-colors">Core Workflow</a>
            <a href="#modules" className="hover:text-cyan-400 transition-colors">Intelligence Modules</a>
            <a href="#architecture" className="hover:text-cyan-400 transition-colors">Enterprise Stack</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs font-bold text-slate-300 hover:text-white px-4 py-2 rounded-xl transition-colors"
            >
              Sign In
            </Link>
            <MagneticWrap>
              <Link
                to="/register"
                className="text-xs font-bold bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-blue-600/30 transition-all flex items-center gap-2"
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticWrap>
          </div>
        </div>
      </header>

      {/* Hero Section with Interactive Depth Parallax */}
      <section className="relative pt-16 pb-20 px-6 z-10">
        {/* Parallax Cosmic Orbs */}
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${(parallax.x * -28).toFixed(1)}px, ${(parallax.y * -24).toFixed(1)}px, 0)`,
            transition: 'transform 180ms ease-out',
          }}
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] bg-blue-600/15 rounded-full blur-3xl pointer-events-none"
        />
        <div
          aria-hidden="true"
          style={{
            transform: `translate3d(${(parallax.x * 24).toFixed(1)}px, ${(parallax.y * 20).toFixed(1)}px, 0)`,
            transition: 'transform 220ms ease-out',
          }}
          className="absolute bottom-10 right-1/4 w-[360px] h-[360px] bg-cyan-500/10 rounded-full blur-3xl pointer-events-none"
        />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <div
            style={{
              transform: `translate3d(${(parallax.x * 8).toFixed(1)}px, ${(parallax.y * 6).toFixed(1)}px, 0)`,
              transition: 'transform 180ms ease-out',
            }}
            className="inline-flex items-center gap-2 bg-slate-900/80 border border-blue-500/30 px-4 py-1.5 rounded-full text-xs font-semibold text-cyan-300 mb-6 backdrop-blur-md shadow-lg shadow-blue-950/40"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>AI-Powered Personalized Student Career &amp; Skill Development Platform</span>
          </div>

          <h1
            style={{
              transform: `perspective(1000px) rotateX(${(parallax.y * -2.2).toFixed(2)}deg) rotateY(${(parallax.x * 2.6).toFixed(2)}deg)`,
              transition: 'transform 160ms ease-out',
            }}
            className="text-4xl sm:text-6xl font-black text-white tracking-tight leading-tight"
          >
            Stop Guessing Your Career Path. <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
              Forge Your Readiness with AI.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-3xl mx-auto leading-relaxed">
            SkillForge AI unifies student profiles, resume extraction, GitHub analysis, skill-gap diagnostics,
            learning roadmaps, AI mock interviews, daily streak tracking, and research assistance into one
            continuous feedback ecosystem.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <MagneticWrap strength={0.25}>
              <Link
                to="/register"
                className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-sm px-8 py-4 rounded-2xl shadow-xl shadow-blue-600/30 transition-all flex items-center gap-2.5"
              >
                Launch Career Command Center <ArrowRight className="w-4 h-4" />
              </Link>
            </MagneticWrap>
            <MagneticWrap strength={0.2}>
              <Link
                to="/login"
                className="bg-slate-900/80 hover:bg-slate-800/90 border border-slate-700 hover:border-cyan-500/50 text-slate-200 font-bold text-sm px-8 py-4 rounded-2xl backdrop-blur-md transition-all"
              >
                Sign In to Profile
              </Link>
            </MagneticWrap>
          </div>

          <p className="mt-5 text-[11px] font-mono text-slate-500 inline-flex items-center gap-1.5">
            <MousePointerClick className="w-3.5 h-3.5 text-cyan-400" />
            Move cursor, tap, or drag anywhere to interact with the Antigravity field
          </p>

          {/* Interactive Continuous Loop Explorer */}
          <div id="workflow" className="mt-14 pt-10 border-t border-slate-800/80 max-w-5xl mx-auto">
            <p className="text-xs font-mono uppercase tracking-widest text-slate-400 mb-5">
              INTERACTIVE INTELLIGENCE FEEDBACK LOOP (TAP OR HOVER ANY STAGE)
            </p>
            <div className="flex flex-wrap justify-center items-center gap-2.5 text-xs font-bold font-mono">
              {LOOP_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIdx;
                return (
                  <React.Fragment key={stage.key}>
                    <button
                      type="button"
                      onMouseEnter={() => { setLoopPaused(true); setActiveStageIdx(idx); }}
                      onMouseLeave={() => setLoopPaused(false)}
                      onClick={() => { setLoopPaused(true); setActiveStageIdx(idx); }}
                      className={`px-3.5 py-2 rounded-xl border transition-all cursor-pointer ${
                        isActive
                          ? `${stage.activeRing} scale-105`
                          : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
                      }`}
                    >
                      {stage.key}
                    </button>
                    {idx < LOOP_STAGES.length - 1 && (
                      <span className={isActive ? 'text-cyan-400 font-black' : 'text-slate-600'}>→</span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Dynamic Live Stage Readout Card */}
            <SpotlightTiltCard
              maxTilt={3}
              spotlightColor="rgba(56, 189, 248, 0.18)"
              className="mt-6 bg-slate-900/75 backdrop-blur-xl border border-slate-800 hover:border-cyan-500/40 rounded-2xl p-5 text-left max-w-3xl mx-auto shadow-2xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-4 h-4 text-cyan-400 animate-spin" style={{ animationDuration: '9s' }} />
                  <h3 className="text-sm font-extrabold text-white">{activeStage.title}</h3>
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 w-fit">
                  {activeStage.metric}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-2 leading-relaxed">
                {activeStage.summary}
              </p>
            </SpotlightTiltCard>
          </div>
        </div>
      </section>

      {/* 12 Interactive 3D Modules Grid Section */}
      <section id="modules" className="py-16 px-6 max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-xs font-mono uppercase tracking-widest text-cyan-400 font-bold mb-2">
            INSTITUTIONAL GRADE ARCHITECTURE
          </h2>
          <h3 className="text-3xl font-black text-white tracking-tight">
            Complete Career Intelligence Ecosystem
          </h3>
          <p className="text-slate-400 text-sm mt-3 max-w-2xl mx-auto">
            Every module feeds into one live student intelligence model to dynamically update your readiness score and daily actions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULES.map((m) => (
            <SpotlightTiltCard
              key={m.num}
              maxTilt={5.5}
              spotlightColor={m.spot}
              className="bg-slate-900/65 backdrop-blur-md border border-slate-800/90 hover:border-cyan-500/40 p-6 rounded-2xl transition-colors group"
            >
              <div>
                <div className={`w-10 h-10 rounded-xl ${m.accent} flex items-center justify-center mb-4 font-mono font-bold text-xs`}>
                  {m.num}
                </div>
                <h4 className="text-base font-bold text-white group-hover:text-cyan-300 transition-colors">
                  {m.title}
                </h4>
                <p className="text-slate-400 text-xs mt-2 leading-relaxed">
                  {m.desc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[10px] font-mono text-slate-500 group-hover:text-cyan-400 transition-colors">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> INTEGRATED
                </span>
                <Zap className="w-3 h-3 opacity-60 group-hover:opacity-100" />
              </div>
            </SpotlightTiltCard>
          ))}
        </div>
      </section>

      {/* Tech Stack Banner */}
      <section id="architecture" className="py-14 px-6 border-t border-slate-800/80 bg-slate-950/60 backdrop-blur-md relative z-10">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div>
            <h4 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Cpu className="w-5 h-5 text-cyan-400" /> Built for Industry &amp; Academic Excellence
            </h4>
            <p className="text-slate-400 text-xs mt-1">Dual-tier AI architecture with persistent storage and Docker/cloud readiness.</p>
          </div>

          <div className="flex flex-wrap gap-3 text-xs font-mono font-bold">
            {['Java 17 + Spring Boot', 'PostgreSQL / H2', 'React 19 + Vite + Tailwind', 'Docker', 'Gemini LLM + Global AI'].map((tech) => (
              <MagneticWrap key={tech} strength={0.18}>
                <span className="inline-block px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 text-slate-200 transition-colors">
                  {tech}
                </span>
              </MagneticWrap>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-slate-800/80 text-center text-xs text-slate-500 relative z-10 bg-slate-950/80">
        <p>© 2026 SkillForge AI — AI-Powered Personalized Student Career &amp; Skill Development Platform.</p>
      </footer>
    </div>
  );
}
