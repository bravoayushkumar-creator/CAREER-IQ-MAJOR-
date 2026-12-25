import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import AiChatWidget from '../components/AiChatWidget';
import PomodoroTimer from '../components/PomodoroTimer';
import { SpotlightTiltCard, MagneticWrap } from '../components/InteractiveMotion';
import {
  Trophy,
  Flame,
  Award,
  BookOpen,
  FolderKanban,
  MessageSquareText,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  TrendingUp,
  Target,
  Zap,
  Activity,
  ChevronRight,
  AlertCircle,
  Compass,
  FileText,
  GitBranch,
  Layers,
  Gauge,
  Radio,
  Briefcase,
  BookMarked,
  Plus,
  RefreshCw,
  ShieldCheck,
  PenLine,
  Timer,
  Cpu,
  Terminal,
  Search,
  SlidersHorizontal,
  Pause,
  Play
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

function useCountUp(target, duration = 650) {
  const [display, setDisplay] = useState(0);
  const prevRef = useRef(0);

  useEffect(() => {
    const end = Number(target) || 0;
    const start = prevRef.current;
    if (start === end) {
      setDisplay(end);
      return;
    }
    const startTime = performance.now();
    let rafId;
    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(start + (end - start) * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        prevRef.current = end;
      }
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return display;
}

const MODULE_COMMANDS = [
  { name: '01 Profile & Account', route: '/profile', tag: 'PROFILE' },
  { name: '02 Resume Analyzer & ATS', route: '/resume-analyzer', tag: 'PDF' },
  { name: '03 GitHub Profile Audit', route: '/github-analyzer', tag: 'CODE' },
  { name: '04 Skill Gap Diagnostics', route: '/skill-gap', tag: 'MATRIX' },
  { name: '05 Personalized Learning', route: '/learning-roadmap', tag: 'ROADMAP' },
  { name: '06 Project Recommendations', route: '/project-recommendations', tag: 'BUILD' },
  { name: '07 AI Mock Interview', route: '/interview-prep', tag: 'VOICE' },
  { name: '08 Daily Targets & Streak', route: '/daily-targets', tag: 'HABITS' },
  { name: '09 Analytics & Badges', route: '/analytics-badges', tag: 'XP' },
  { name: '10 Research Assistant', route: '/research-assistant', tag: 'PAPERS' },
  { name: '11 Job Market & Apply Hub', route: '/job-market', tag: 'JOBS' },
  { name: '12 Cover Letter AI', route: '/cover-letter', tag: 'WRITER' },
  { name: '13 Deep Focus Timer', route: '/focus-timer', tag: 'SPRINT' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [gamification, setGamification] = useState(null);
  const [savedJobs, setSavedJobs] = useState([]);
  const [focusToday, setFocusToday] = useState(null);
  const [researchProfile, setResearchProfile] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [health, setHealth] = useState(null);

  // Runtime HUD & Interactive controls
  const [autoSync, setAutoSync] = useState(true);
  const [lastSyncedAt, setLastSyncedAt] = useState(Date.now());
  const [secondsAgo, setSecondsAgo] = useState(0);
  const [liveClock, setLiveClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  );
  const [syncPulseText, setSyncPulseText] = useState('');
  const [commandQuery, setCommandQuery] = useState('');
  const [commandOpen, setCommandOpen] = useState(false);

  // Interactive UI panels
  const [showAllSkills, setShowAllSkills] = useState(false);
  const [chartTab, setChartTab] = useState('pillars'); // 'pillars' | 'history'
  const [simBoosts, setSimBoosts] = useState({ skill: false, project: false, interview: false, streak: false });

  // Inline Quick Target states
  const [quickTargetTitle, setQuickTargetTitle] = useState('');
  const [addingTarget, setAddingTarget] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchAllDashboardData = useCallback(async (silent = false) => {
    if (!silent) setError('');
    try {
      const [dbRes, analRes, gamRes, jobsRes, focusRes, resProfRes, aiRes, healthRes] = await Promise.allSettled([
        api.get('/api/dashboard'),
        api.get('/api/analytics'),
        api.get('/api/gamification'),
        api.get('/api/job-market/saved'),
        api.get('/api/focus-sessions/today'),
        api.get('/api/research/profile'),
        api.get('/api/auth/ai-status'),
        api.get('/api/health'),
      ]);

      if (dbRes.status === 'fulfilled') setData(dbRes.value.data);
      else if (!silent) setError('Unable to fetch dashboard data. Please verify backend connection.');

      if (analRes.status === 'fulfilled') setAnalytics(analRes.value.data);
      if (gamRes.status === 'fulfilled') setGamification(gamRes.value.data);
      if (jobsRes.status === 'fulfilled') setSavedJobs(jobsRes.value.data || []);
      if (focusRes.status === 'fulfilled') setFocusToday(focusRes.value.data);
      if (resProfRes.status === 'fulfilled') setResearchProfile(resProfRes.value.data);
      if (aiRes.status === 'fulfilled') setAiStatus(aiRes.value.data);
      if (healthRes.status === 'fulfilled') setHealth(healthRes.value.data);

      setLastSyncedAt(Date.now());
      setSecondsAgo(0);
    } catch {
      if (!silent) setError('Unable to fetch dashboard data. Please verify backend connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
    fetchAllDashboardData(false);
  }, [fetchAllDashboardData]);

  // 1-second live runtime clock & sync age ticker
  useEffect(() => {
    const tick = setInterval(() => {
      setLiveClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setSecondsAgo(Math.max(0, Math.floor((Date.now() - lastSyncedAt) / 1000)));
    }, 1000);
    return () => clearInterval(tick);
  }, [lastSyncedAt]);

  // Silent 15s runtime telemetry auto-sync
  useEffect(() => {
    if (!autoSync) return undefined;
    const poller = setInterval(() => {
      fetchAllDashboardData(true);
    }, 15000);
    return () => clearInterval(poller);
  }, [autoSync, fetchAllDashboardData]);

  const flashRuntimeEvent = (msg) => {
    setSyncPulseText(msg);
    setTimeout(() => setSyncPulseText(''), 3000);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    fetchAllDashboardData(false);
    flashRuntimeEvent('Telemetry resynced');
  };

  const handleToggleTarget = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'COMPLETED' ? 'NOT_STARTED' : 'COMPLETED';
    try {
      await api.patch(`/api/targets/${id}/status`, { status: nextStatus });
      window.dispatchEvent(new Event('notifications-updated'));
      flashRuntimeEvent(nextStatus === 'COMPLETED' ? '+20 XP synced • Readiness recalculated' : 'Target status updated');
      fetchAllDashboardData(true);
    } catch {}
  };

  const handleQuickAddTarget = async (e) => {
    e.preventDefault();
    if (!quickTargetTitle.trim()) return;
    setAddingTarget(true);
    try {
      await api.post('/api/targets', {
        title: quickTargetTitle.trim(),
        targetType: 'LEARNING',
        targetDate: new Date().toISOString().split('T')[0],
      });
      setQuickTargetTitle('');
      flashRuntimeEvent('Target injected into runtime queue');
      fetchAllDashboardData(true);
    } catch {} finally {
      setAddingTarget(false);
    }
  };

  const handleGenerateDailyPlan = async () => {
    setGeneratingPlan(true);
    try {
      await api.post('/api/daily-targets/generate');
      flashRuntimeEvent('AI generated today targets from gaps & roadmap');
      fetchAllDashboardData(true);
    } catch {} finally {
      setGeneratingPlan(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const student = data?.student || {};
  const careerReadiness = data?.careerReadiness ?? 0;
  const skills = data?.skills || [];
  const skillGaps = data?.skillGaps || [];
  const roadmap = data?.roadmap || [];
  const projectRecommendation = data?.projectRecommendation || [];
  const interview = data?.interview || [];
  const dailyTargets = data?.dailyTargets || [];
  const consistency = data?.consistency ?? 0;
  const achievements = data?.achievements || [];
  const recentActivity = data?.recentActivity || [];
  const aiInsight = data?.aiInsight || 'Upload your resume or connect GitHub to unlock personalized career diagnostics.';

  const activeProvider = aiStatus?.provider || 'FALLBACK';
  const targetCareer = student.targetCareer || 'Software Engineer';

  const unlockedBadgesCount = achievements.filter((a) => a.unlocked).length;
  const totalBadgesCount = achievements.length;
  const currentLevel = gamification?.level ?? student.currentLevel ?? 1;
  const levelTitle = gamification?.title || 'Aspiring Engineer';
  const totalXp = gamification?.totalXp ?? student.currentXp ?? 0;
  const xpProgressPct = Math.round(gamification?.progressPercentage ?? 0);
  const appliedCount = savedJobs.filter((j) => ['APPLIED', 'INTERVIEWING', 'OFFER'].includes(j.status)).length;
  const completedTargetsToday = dailyTargets.filter((t) => t.status === 'COMPLETED').length;
  const focusMinutesToday = focusToday?.todayFocusMinutes ?? 0;
  const focusSessionsToday = focusToday?.sessionsCount ?? 0;

  const skillsScore = analytics?.skillsScore ?? 0;
  const projectsScore = analytics?.projectsScore ?? 0;
  const interviewScore = analytics?.interviewScore ?? 0;
  const consistencyScore = analytics?.consistencyScore ?? 0;

  // What-If Simulation score calculation (client preview on top of real weights 35/25/25/15)
  const isSimulating = simBoosts.skill || simBoosts.project || simBoosts.interview || simBoosts.streak;
  const simSkills = Math.min(100, skillsScore + (simBoosts.skill ? 20 : 0));
  const simProjects = Math.min(100, projectsScore + (simBoosts.project ? 25 : 0));
  const simInterview = Math.min(100, interviewScore + (simBoosts.interview ? 25 : 0));
  const simConsistency = Math.min(100, consistencyScore + (simBoosts.streak ? 30 : 0));
  const simulatedReadiness = isSimulating
    ? Math.min(100, Math.round(simSkills * 0.35 + simProjects * 0.25 + simInterview * 0.25 + simConsistency * 0.15))
    : careerReadiness;

  // Smooth animated counters
  const animXp = useCountUp(totalXp);
  const animSkills = useCountUp(skills.length);
  const animApplied = useCountUp(appliedCount);
  const animStreak = useCountUp(consistency);
  const animReadiness = useCountUp(simulatedReadiness);

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (simulatedReadiness / 100) * circumference;

  const pillarBars = [
    { name: 'Skills', score: simSkills, liveScore: skillsScore, weight: '35%', route: '/skill-gap' },
    { name: 'Projects', score: simProjects, liveScore: projectsScore, weight: '25%', route: '/project-recommendations' },
    { name: 'Interview', score: simInterview, liveScore: interviewScore, weight: '25%', route: '/interview-prep' },
    { name: 'Consistency', score: simConsistency, liveScore: consistencyScore, weight: '15%', route: '/daily-targets' },
  ];

  const topGaps = skillGaps.slice(0, 3);
  const highestPriorityGap = topGaps.length > 0 ? topGaps[0] : null;

  const filteredCommands = useMemo(() => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return MODULE_COMMANDS;
    return MODULE_COMMANDS.filter((c) => c.name.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
  }, [commandQuery]);

  const nextBestAction = useMemo(() => {
    if (skills.length === 0) {
      return {
        badge: 'PIPELINE STEP 01 • CALIBRATION',
        title: 'Upload Your Resume or Sync GitHub Profile',
        reason: 'Skill extraction initializes your Skill Gap matrix, Roadmap milestones, and Profile Job Match %.',
        impact: '+20 Readiness Points upon skill calibration',
        cta: 'Analyze Resume',
        route: '/resume-analyzer',
        secondaryCta: 'Sync GitHub',
        secondaryRoute: '/github-analyzer',
      };
    }
    if (roadmap.length === 0 && skillGaps.length > 0) {
      return {
        badge: 'PIPELINE STEP 02 • ROADMAP',
        title: `Generate Your ${targetCareer} Learning Roadmap`,
        reason: `Detected ${skillGaps.length} skill gap(s), led by ${highestPriorityGap?.skillName || 'core skills'}. Activate ordered milestones.`,
        impact: '+12 Readiness Points trajectory lift',
        cta: 'Build Roadmap',
        route: '/learning-roadmap',
      };
    }
    if (highestPriorityGap && !projectRecommendation.some((p) => p.completed)) {
      return {
        badge: 'HIGH PRIORITY • PORTFOLIO EVIDENCE',
        title: `Build a ${highestPriorityGap.skillName} Portfolio Project`,
        reason: aiInsight,
        impact: '+15 Readiness Points & +200 XP',
        cta: 'Open Project Specs',
        route: '/project-recommendations',
      };
    }
    if (!interview.some((i) => i.status === 'COMPLETED')) {
      return {
        badge: 'HIGH PRIORITY • INTERVIEW LOOP',
        title: `Run AI Mock Interview for ${targetCareer}`,
        reason: 'Interviews carry 25% of Readiness weight and unlock 5-criteria rubric scoring & ideal model answers.',
        impact: '+15 to +25 Readiness Points',
        cta: 'Launch Mock Interview',
        route: '/interview-prep',
      };
    }
    return {
      badge: 'RUNTIME READY • ACCELERATION',
      title: `Apply to Profile-Matched ${targetCareer} Roles`,
      reason: `Readiness is at ${careerReadiness}% with ${skills.length} verified skills. Attach your resume and track verified portals.`,
      impact: '+20 XP per tracked application',
      cta: 'Open Job Hub',
      route: '/job-market',
    };
  }, [skills.length, roadmap.length, skillGaps.length, highestPriorityGap, projectRecommendation, interview, targetCareer, aiInsight, careerReadiness]);

  const journeyStages = [
    { id: 'profile', name: 'PROFILE', label: 'Student Identity', route: '/profile', completed: !!(student.name && student.college && student.targetCareer) },
    { id: 'skills', name: 'SKILLS', label: `${skills.length} Verified`, route: '/resume-analyzer', completed: skills.length > 0 },
    { id: 'learning', name: 'ROADMAP', label: roadmap.length ? `${roadmap.filter((r) => r.status === 'COMPLETED').length}/${roadmap.length} Done` : 'Generate Plan', route: '/learning-roadmap', completed: roadmap.some((r) => r.status === 'COMPLETED') },
    { id: 'projects', name: 'PROJECTS', label: projectRecommendation.length ? `${projectRecommendation.filter((p) => p.completed).length} Built` : 'AI Blueprints', route: '/project-recommendations', completed: projectRecommendation.some((p) => p.completed) },
    { id: 'interview', name: 'INTERVIEW', label: interview.length ? `${interview.length} Session(s)` : 'AI Mock Prep', route: '/interview-prep', completed: interview.some((i) => i.score > 0) },
    { id: 'jobs', name: 'APPLY', label: appliedCount > 0 ? `${appliedCount} Tracked` : 'Verified Portals', route: '/job-market', completed: careerReadiness >= 75 || appliedCount > 0 },
  ];

  const trajectoryLabel =
    careerReadiness >= 75 ? 'Interview & Job Ready' : careerReadiness >= 40 ? 'Active Acceleration' : skills.length > 0 ? 'Foundation Built' : 'Awaiting Calibration';

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <div className="relative flex items-center justify-center">
          <div className="w-20 h-20 rounded-full border-2 border-cyan-500/30 animate-runtime-ring absolute" />
          <div className="w-16 h-16 rounded-full border-4 border-blue-200 dark:border-slate-700 border-t-blue-600 dark:border-t-cyan-400 animate-spin" />
          <Cpu className="w-6 h-6 text-blue-600 dark:text-cyan-400 absolute animate-pulse" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-xs font-bold text-gray-800 dark:text-cyan-300 font-mono tracking-widest uppercase">
            Booting SkillForge Runtime Telemetry...
          </p>
          <p className="text-[11px] text-gray-500 dark:text-slate-400 font-mono">
            Syncing Readiness • Skills • Focus • AI Engine
          </p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 p-6 rounded-2xl text-red-700 dark:text-red-300 flex items-center gap-3">
        <AlertCircle className="w-6 h-6 shrink-0 text-red-500" />
        <div>
          <h4 className="font-bold text-sm">Runtime Telemetry Offline</h4>
          <p className="text-xs mt-1">{error || 'Could not retrieve data from backend.'}</p>
          <button
            onClick={() => fetchAllDashboardData(false)}
            className="mt-3 text-xs bg-red-600 text-white font-semibold px-4 py-2 rounded-xl hover:bg-red-700 transition-colors shadow-sm"
          >
            Reconnect Runtime
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto pb-12">

      {/* ==================== 1. ANTIGRAVITY-STYLE LIVE RUNTIME HUD BAR ==================== */}
      <div className="bg-slate-950/90 backdrop-blur-xl text-slate-100 rounded-2xl border border-slate-800/80 shadow-xl shadow-blue-950/15 px-4 py-3 relative overflow-visible">
        <div className="absolute inset-x-4 top-0 h-[2px] rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 opacity-80" />
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          {/* Left: Live Clock & Sync Status */}
          <div className="flex items-center gap-2.5 flex-wrap text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800/90 border border-slate-700 text-slate-300">
              <Clock className="w-3 h-3 text-blue-400" />
              {liveClock}
            </span>

            <span className="text-slate-400 hidden sm:inline">
              Synced {secondsAgo}s ago
            </span>

            {syncPulseText && (
              <span className="px-2.5 py-0.5 rounded-full bg-blue-600/30 border border-blue-400/50 text-blue-200 font-bold animate-pulse">
                {syncPulseText}
              </span>
            )}
          </div>

          {/* Right: Command Launcher + Auto-Sync Toggle */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="relative">
              <div className="flex items-center bg-slate-900 border border-slate-700/80 focus-within:border-cyan-400 rounded-xl px-2.5 py-1.5 w-60 sm:w-72 transition-colors">
                <Terminal className="w-3.5 h-3.5 text-cyan-400 mr-2 shrink-0" />
                <input
                  type="text"
                  value={commandQuery}
                  onFocus={() => setCommandOpen(true)}
                  onBlur={() => setTimeout(() => setCommandOpen(false), 180)}
                  onChange={(e) => {
                    setCommandQuery(e.target.value);
                    setCommandOpen(true);
                  }}
                  placeholder="Jump to module (e.g. interview, jobs)..."
                  className="bg-transparent text-xs text-white placeholder-slate-400 focus:outline-none w-full font-mono"
                />
                <Search className="w-3.5 h-3.5 text-slate-500 ml-1 shrink-0" />
              </div>

              {commandOpen && (
                <div className="absolute right-0 mt-1.5 w-72 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 max-h-64 overflow-y-auto p-1.5 space-y-0.5">
                  {filteredCommands.length > 0 ? (
                    filteredCommands.map((cmd) => (
                      <button
                        key={cmd.route}
                        type="button"
                        onMouseDown={() => navigate(cmd.route)}
                        className="w-full text-left px-2.5 py-2 rounded-lg hover:bg-slate-800 flex items-center justify-between text-xs text-slate-200 transition-colors"
                      >
                        <span className="font-medium truncate">{cmd.name}</span>
                        <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300">
                          {cmd.tag}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-3 py-2 text-xs text-slate-400">No matching module</div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setAutoSync((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-mono font-bold border transition-all ${
                autoSync
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle 15s live telemetry polling"
            >
              {autoSync ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
              {autoSync ? 'LIVE SYNC: ON' : 'SYNC PAUSED'}
            </button>

            <button
              type="button"
              onClick={handleRefresh}
              title="Force Resync Runtime Data"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              Sync
            </button>
          </div>
        </div>
      </div>

      {/* ==================== 2. COMMAND HEADER & QUICK LAUNCHPAD ==================== */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
            {getGreeting()},{' '}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 dark:from-cyan-400 dark:via-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
              {student.name || 'Student'}
            </span>
            !
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex items-center gap-2 flex-wrap">
            <span>Career Track: <strong className="text-gray-900 dark:text-gray-100 font-semibold">{targetCareer}</strong></span>
            {student.college && <span className="text-gray-400">• {student.degree} (Year {student.year})</span>}
            <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {trajectoryLabel}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <MagneticWrap>
            <Link to="/resume-analyzer" className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5" /> Resume
            </Link>
          </MagneticWrap>
          <MagneticWrap>
            <Link to="/github-analyzer" className="text-xs font-bold bg-slate-900 hover:bg-slate-800 dark:bg-slate-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" /> GitHub
            </Link>
          </MagneticWrap>
          <MagneticWrap>
            <Link to="/interview-prep" className="text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5">
              <MessageSquareText className="w-3.5 h-3.5" /> AI Interview
            </Link>
          </MagneticWrap>
          <MagneticWrap>
            <Link to="/job-market" className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" /> Verified Jobs
            </Link>
          </MagneticWrap>
          <MagneticWrap>
            <Link to="/cover-letter" className="text-xs font-bold bg-purple-600 hover:bg-purple-700 text-white px-3.5 py-2 rounded-xl shadow-sm transition-all flex items-center gap-1.5">
              <PenLine className="w-3.5 h-3.5" /> Cover Letter
            </Link>
          </MagneticWrap>
        </div>
      </div>

      {/* ==================== 3. ANIMATED LIVE KPI TELEMETRY STRIP ==================== */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SpotlightTiltCard
          onClick={() => navigate('/analytics-badges')}
          spotlightColor="rgba(99, 102, 241, 0.22)"
          className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-indigo-400 hover:shadow-lg hover:shadow-indigo-500/10 p-4 rounded-2xl shadow-sm cursor-pointer group transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase text-indigo-600 dark:text-indigo-400">Lv.{currentLevel} • {levelTitle}</span>
            <Trophy className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white mt-1 font-mono">{animXp} XP</div>
          <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mt-2 relative">
            <div className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 rounded-full transition-all duration-700" style={{ width: `${Math.min(100, xpProgressPct)}%` }} />
          </div>
          <div className="text-[10px] text-gray-500 mt-1.5 flex justify-between">
            <span>{unlockedBadgesCount}/{totalBadgesCount} Badges</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-bold group-hover:underline">{xpProgressPct}% to Lv.{currentLevel + 1}</span>
          </div>
        </SpotlightTiltCard>

        <SpotlightTiltCard
          onClick={() => navigate('/skill-gap')}
          spotlightColor="rgba(59, 130, 246, 0.22)"
          className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-blue-400 hover:shadow-lg hover:shadow-blue-500/10 p-4 rounded-2xl shadow-sm cursor-pointer group transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase text-blue-600 dark:text-blue-400">Skills &amp; Gaps</span>
            <Award className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white mt-1 font-mono">{animSkills} Verified</div>
          <div className="text-[11px] text-gray-500 mt-2 flex items-center justify-between">
            <span className={skillGaps.length > 0 ? 'text-amber-600 dark:text-amber-400 font-bold' : 'text-emerald-600 font-bold'}>
              {skillGaps.length > 0 ? `${skillGaps.length} Gap(s) Found` : 'All Core Verified'}
            </span>
            <span className="text-blue-600 dark:text-blue-400 font-bold group-hover:underline">Diagnose →</span>
          </div>
        </SpotlightTiltCard>

        <SpotlightTiltCard
          onClick={() => navigate('/job-market')}
          spotlightColor="rgba(16, 185, 129, 0.22)"
          className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 p-4 rounded-2xl shadow-sm cursor-pointer group transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase text-emerald-600 dark:text-emerald-400">Job Applications</span>
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white mt-1 font-mono">{animApplied} Applied</div>
          <div className="text-[11px] text-gray-500 mt-2 flex items-center justify-between">
            <span>{savedJobs.length} Total Tracked</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold group-hover:underline">Apply Hub →</span>
          </div>
        </SpotlightTiltCard>

        <SpotlightTiltCard
          onClick={() => navigate('/focus-timer')}
          spotlightColor="rgba(249, 115, 22, 0.22)"
          className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/70 hover:border-orange-400 hover:shadow-lg hover:shadow-orange-500/10 p-4 rounded-2xl shadow-sm cursor-pointer group transition-all"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase text-orange-600 dark:text-orange-400">Focus &amp; Streak</span>
            <Flame className="w-4 h-4 text-orange-500 fill-current" />
          </div>
          <div className="text-2xl font-black text-gray-900 dark:text-white mt-1 font-mono">{animStreak}d Streak</div>
          <div className="text-[11px] text-gray-500 mt-2 flex items-center justify-between">
            <span>{focusMinutesToday}m focus ({focusSessionsToday} sprints)</span>
            <span className="text-orange-600 dark:text-orange-400 font-bold group-hover:underline">Timer →</span>
          </div>
        </SpotlightTiltCard>
      </div>

      {/* ==================== 4. ORBITAL READINESS ENGINE + LIVE RUNTIME COMPASS ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

        {/* HERO: ORBITAL READINESS HUD + WHAT-IF SIMULATOR (4 COLS) */}
        <SpotlightTiltCard
          maxTilt={4}
          spotlightColor="rgba(34, 211, 238, 0.22)"
          className="lg:col-span-4 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 rounded-3xl shadow-xl border border-slate-800/90"
        >
          <div className="absolute -top-10 -right-10 w-52 h-52 bg-cyan-500/15 rounded-full blur-3xl pointer-events-none animate-float-orb" />

          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              <Gauge className="w-4 h-4 text-cyan-400" />
              <span className="text-[11px] font-mono uppercase font-bold tracking-widest text-cyan-300">
                {isSimulating ? 'SIMULATED READINESS' : 'LIVE READINESS'}
              </span>
            </div>
            <span className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border ${
              isSimulating
                ? 'bg-purple-500/25 text-purple-200 border-purple-400/50'
                : simulatedReadiness >= 75
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : simulatedReadiness >= 50
                ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
            }`}>
              {isSimulating ? `Preview (+${simulatedReadiness - careerReadiness}%)` : simulatedReadiness >= 75 ? 'Job Ready' : simulatedReadiness >= 50 ? 'On Track' : 'Foundational'}
            </span>
          </div>

          <div className="my-5 flex items-center justify-center gap-5 relative z-10">
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <div className="absolute inset-1 rounded-full border border-cyan-400/25 animate-runtime-ring" />
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r={radius} className="text-slate-800 stroke-current" strokeWidth="10" fill="transparent" />
                <circle
                  cx="60" cy="60" r={radius}
                  className={`${isSimulating ? 'text-purple-400' : 'text-cyan-400'} stroke-current transition-all duration-700 ease-out`}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-3xl font-black font-mono tracking-tight text-white block">
                  {animReadiness}%
                </span>
                <span className="text-[9px] text-slate-400 uppercase font-mono tracking-widest font-bold">
                  Readiness
                </span>
              </div>
            </div>

            <div className="flex-1 space-y-2 text-[11px]">
              {pillarBars.map((p) => (
                <div key={p.name}>
                  <div className="flex justify-between font-bold text-slate-300 mb-0.5">
                    <span>{p.name} <span className="text-[9px] text-slate-500">({p.weight})</span></span>
                    <span className={p.score > p.liveScore ? 'text-purple-300 font-mono' : 'text-cyan-300 font-mono'}>{p.score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        p.score > p.liveScore
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-400'
                          : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                      }`}
                      style={{ width: `${p.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive What-If Boost Simulator */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-3 space-y-2 relative z-10">
            <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span className="flex items-center gap-1 font-bold text-cyan-300">
                <SlidersHorizontal className="w-3 h-3" /> IMPACT SIMULATOR
              </span>
              {isSimulating && (
                <button
                  type="button"
                  onClick={() => setSimBoosts({ skill: false, project: false, interview: false, streak: false })}
                  className="text-slate-400 hover:text-white underline"
                >
                  Reset Live
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              {[
                { key: 'skill', label: '+Close Top Gap' },
                { key: 'project', label: '+Build 1 Project' },
                { key: 'interview', label: '+Mock Interview' },
                { key: 'streak', label: '+7d Streak' },
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setSimBoosts((prev) => ({ ...prev, [item.key]: !prev[item.key] }))}
                  className={`px-2 py-1 rounded-lg font-mono font-bold border text-left transition-all ${
                    simBoosts[item.key]
                      ? 'bg-purple-600/30 border-purple-400 text-purple-200'
                      : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {simBoosts[item.key] ? '✓ ' : '+ '}{item.label.replace(/^\+/, '')}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400 relative z-10">
            <span className="truncate">Target: <strong className="text-white font-semibold">{targetCareer}</strong></span>
            <Link to="/analytics-badges" className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 shrink-0">
              Analytics <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </SpotlightTiltCard>

        {/* PRIMARY: RUNTIME COMPASS & 4-ENGINE PIPELINE MONITOR (8 COLS) */}
        <SpotlightTiltCard
          maxTilt={2.5}
          spotlightColor="rgba(59, 130, 246, 0.14)"
          className="lg:col-span-8 bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/60 text-blue-600 dark:text-blue-400">
                <Compass className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-extrabold text-gray-900 dark:text-white">AI Career Compass</h3>
                  <span className="text-[10px] font-mono font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                    <Radio className="w-3 h-3 animate-pulse" /> LIVE RUNTIME
                  </span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Real-time Signal Across Skills, Projects, Interviews &amp; Research</p>
              </div>
            </div>

            <Link to="/skill-gap" className="text-xs font-mono font-bold px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 rounded-full border border-blue-200 dark:border-blue-800 hover:bg-blue-100">
              Explore Diagnostics →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-2">
            <div className="bg-gray-50/80 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-blue-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">CAREER ALIGNMENT</span>
                <Radio className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">{targetCareer}</h4>
              <span className="text-[11px] text-blue-600 dark:text-blue-400 font-semibold mt-1.5 inline-block">
                {skills.length} Verified Profile Skill(s)
              </span>
            </div>

            <div className="bg-gray-50/80 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-amber-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">PRIMARY FOCUS GAP</span>
                <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">
                {highestPriorityGap ? highestPriorityGap.skillName : (skills.length === 0 ? 'Resume / GitHub Needed' : 'All Core Skills Verified')}
              </h4>
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold mt-1.5 inline-block">
                {highestPriorityGap ? `${highestPriorityGap.gapSeverity || 'HIGH'} Priority Gap` : 'Run Gap Scan Anytime'}
              </span>
            </div>

            <div className="bg-gray-50/80 dark:bg-gray-900/60 p-4 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-emerald-300 transition-colors">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider">PORTFOLIO &amp; PRACTICE</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <h4 className="text-sm font-bold text-gray-900 dark:text-white mt-1.5">
                {interview.filter((i) => i.status === 'COMPLETED').length} Mocks • {researchProfile?.papersUploaded ?? 0} Papers
              </h4>
              <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mt-1.5 inline-block">
                {projectRecommendation.filter((p) => p.completed).length} / {projectRecommendation.length} Projects Built
              </span>
            </div>
          </div>

          {/* Expandable Verified Skills Strip */}
          {skills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-2">
              <span className="text-[10px] font-bold uppercase text-gray-400 mr-1">Verified Skills:</span>
              {(showAllSkills ? skills : skills.slice(0, 9)).map((s, idx) => (
                <span key={idx} className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                  {s.name}
                </span>
              ))}
              {skills.length > 9 && (
                <button
                  type="button"
                  onClick={() => setShowAllSkills((v) => !v)}
                  className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline px-1.5"
                >
                  {showAllSkills ? 'Show less' : `+${skills.length - 9} more`}
                </button>
              )}
            </div>
          )}

          {/* Runtime Subsystem Matrix */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 mt-2 border-t border-gray-100 dark:border-gray-700/80">
            {[
              { label: 'Skill Engine', state: skills.length > 0 ? 'CALIBRATED' : 'IDLE', ok: skills.length > 0, route: '/skill-gap' },
              { label: 'Roadmap Engine', state: roadmap.length > 0 ? `${roadmap.filter((r) => r.status === 'COMPLETED').length}/${roadmap.length}` : 'STANDBY', ok: roadmap.length > 0, route: '/learning-roadmap' },
              { label: 'Interview Loop', state: interview.length > 0 ? `${interview.length} RUNS` : 'READY', ok: interview.length > 0, route: '/interview-prep' },
              { label: 'Job Tracker', state: `${appliedCount} APPLIED`, ok: appliedCount > 0, route: '/job-market' },
            ].map((sub) => (
              <Link key={sub.label} to={sub.route} className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-700/70 hover:border-blue-300 flex items-center justify-between text-[10px] font-mono">
                <span className="text-gray-600 dark:text-gray-300 font-bold">{sub.label}</span>
                <span className={`font-extrabold ${sub.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>{sub.state}</span>
              </Link>
            ))}
          </div>
        </SpotlightTiltCard>
      </div>

      {/* ==================== 5. ADAPTIVE AI NEXT BEST ACTION ==================== */}
      <SpotlightTiltCard
        maxTilt={2}
        spotlightColor="rgba(255, 255, 255, 0.16)"
        className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white p-6 rounded-3xl shadow-xl"
      >
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent w-1/3 pointer-events-none animate-runtime-scan" />

        <div className="flex items-start gap-4 relative z-10">
          <div className="p-3 bg-white/20 backdrop-blur-md text-white rounded-2xl shrink-0 mt-1 shadow-inner">
            <Sparkles className="w-6 h-6 fill-current animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-white">
                {nextBestAction.badge}
              </span>
              <span className="text-[10px] font-bold bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-full">
                RECOMMENDED NEXT
              </span>
            </div>

            <h3 className="text-xl sm:text-2xl font-black mt-2 tracking-tight">
              {nextBestAction.title}
            </h3>
            <p className="text-blue-100 text-xs sm:text-sm mt-1 max-w-2xl leading-relaxed">
              {nextBestAction.reason}
            </p>
            <p className="text-blue-200 text-xs mt-1 font-mono">
              ⚡ Expected Impact: {nextBestAction.impact}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap relative z-10">
          {nextBestAction.secondaryCta && (
            <Link
              to={nextBestAction.secondaryRoute}
              className="bg-white/15 hover:bg-white/25 text-white border border-white/30 font-extrabold text-xs px-5 py-3 rounded-2xl transition-all"
            >
              {nextBestAction.secondaryCta}
            </Link>
          )}
          <MagneticWrap>
            <Link
              to={nextBestAction.route}
              className="bg-white text-blue-700 hover:bg-blue-50 font-extrabold text-xs px-6 py-3.5 rounded-2xl shadow-lg transition-all flex items-center gap-2 hover:scale-[1.02]"
            >
              {nextBestAction.cta} <ArrowRight className="w-4 h-4" />
            </Link>
          </MagneticWrap>
        </div>
        </div>
      </SpotlightTiltCard>

      {/* ==================== 6. CAREER PIPELINE MAP ==================== */}
      <div className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-600" /> Execution Pipeline Map
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">Live progression across all 6 SkillForge stages</p>
          </div>
          <span className="text-xs font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800/60">
            {journeyStages.filter((s) => s.completed).length} / 6 Active Completed
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 pt-1">
          {journeyStages.map((stage, idx) => (
            <SpotlightTiltCard
              key={stage.id}
              maxTilt={6}
              spotlightColor={stage.completed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(59, 130, 246, 0.16)'}
              onClick={() => navigate(stage.route)}
              className={`p-3.5 rounded-2xl border cursor-pointer group ${
                stage.completed
                  ? 'bg-blue-50/75 dark:bg-blue-950/35 border-blue-200 dark:border-blue-800/80 hover:border-blue-400'
                  : 'bg-gray-50/75 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700/60 hover:border-gray-400'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono font-extrabold text-gray-400 group-hover:text-blue-600 transition-colors">
                  0{idx + 1}
                </span>
                {stage.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100 dark:fill-emerald-950" />
                ) : (
                  <Clock className="w-4 h-4 text-gray-400" />
                )}
              </div>
              <div>
                <h4 className="text-xs font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {stage.name}
                </h4>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{stage.label}</p>
              </div>
              <div className="mt-3 pt-2 border-t border-gray-200/50 dark:border-gray-700/50 flex items-center justify-between text-[9px] font-bold">
                <span className={stage.completed ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                  {stage.completed ? 'VERIFIED' : 'PENDING'}
                </span>
                <ArrowRight className="w-3 h-3 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </SpotlightTiltCard>
          ))}
        </div>
      </div>

      {/* ==================== 7. SKILL INTELLIGENCE MATRIX & RECENT APPLICATIONS ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" /> Skill Gap Intelligence
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Current vs Required Industry Proficiency Diagnostic</p>
            </div>
            <Link to="/skill-gap" className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
              Full Gap Diagnostic →
            </Link>
          </div>

          <div className="space-y-3 pt-1">
            {skillGaps.length > 0 ? (
              skillGaps.slice(0, 4).map((gap, i) => (
                <div key={i} className="p-3.5 rounded-2xl border border-gray-100 dark:border-gray-700/80 bg-gray-50/50 dark:bg-gray-900/40 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-gray-900 dark:text-white text-sm">{gap.skillName}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300">
                        Gap: {gap.gapSeverity || 'HIGH'}
                      </span>
                      <span className="text-[10px] text-gray-500 font-mono">Priority: {gap.priority || 'HIGH'}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px] font-medium pt-1">
                    <div>
                      <span className="text-gray-400 text-[10px] block">CURRENT LEVEL</span>
                      <span className="font-bold text-gray-800 dark:text-gray-200">{gap.currentProficiency}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] block">REQUIRED LEVEL</span>
                      <span className="font-bold text-blue-600 dark:text-blue-400">{gap.requiredProficiency}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 text-[10px] block">NEXT ACTION</span>
                      <span className="text-gray-600 dark:text-gray-300 line-clamp-1">{gap.recommendedAction || 'Complete Milestone'}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-xs text-gray-500 space-y-3 bg-gray-50/50 dark:bg-gray-900/30 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
                <p>No skill gaps pending for your current targets.</p>
                <div className="flex justify-center gap-2">
                  <Link to="/resume-analyzer" className="px-3.5 py-1.5 bg-blue-600 text-white rounded-xl font-bold">
                    Upload Resume
                  </Link>
                  <Link to="/skill-gap" className="px-3.5 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-blue-600 dark:text-blue-400 rounded-xl font-bold">
                    Run Gap Scan
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-emerald-600" /> Recent Applications
            </h3>
            <Link to="/job-market" className="text-xs font-bold text-emerald-600 hover:underline">
              Apply Hub →
            </Link>
          </div>

          <div className="space-y-2.5">
            {savedJobs.length > 0 ? (
              savedJobs.slice(0, 4).map((job) => (
                <div key={job.id} className="p-3 rounded-2xl border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 hover:border-emerald-300 transition-colors">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-extrabold text-gray-900 dark:text-white truncate">{job.title}</h4>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 shrink-0">
                      {job.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">{job.company} • {job.matchScore || 75}% Match</p>
                </div>
              ))
            ) : (
              <div className="p-5 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl text-center text-xs text-gray-500 space-y-2">
                <p>No job applications tracked yet.</p>
                <Link to="/job-market" className="text-emerald-600 font-bold underline block">
                  Browse Verified &amp; Startup Jobs
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ==================== 8. AI ASSISTANT + POMODORO + LIVE TELEMETRY CHARTS ==================== */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <AiChatWidget
            embedded={true}
            targetCareer={targetCareer}
            readinessScore={careerReadiness}
          />
        </div>

        <div className="space-y-6 flex flex-col justify-between">
          <PomodoroTimer compact={true} />

          <div className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-5 rounded-3xl shadow-sm hover:shadow-lg transition-all flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-blue-600" /> Telemetry Analytics
              </h3>
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-900 p-0.5 rounded-lg text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setChartTab('pillars')}
                  className={`px-2 py-0.5 rounded-md ${chartTab === 'pillars' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-cyan-300 shadow-xs' : 'text-gray-500'}`}
                >
                  Pillars
                </button>
                <button
                  type="button"
                  onClick={() => setChartTab('history')}
                  className={`px-2 py-0.5 rounded-md ${chartTab === 'history' ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-cyan-300 shadow-xs' : 'text-gray-500'}`}
                >
                  Trend
                </button>
              </div>
            </div>

            <div className="h-36 w-full mt-2">
              {chartTab === 'history' && analytics?.history && analytics.history.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={analytics.history}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.15} />
                    <XAxis dataKey="date" stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#fff', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="score" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.18} strokeWidth={2.5} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={pillarBars} barSize={22}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.15} />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#9CA3AF" fontSize={9} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', color: '#fff', fontSize: '11px' }} />
                    <Bar dataKey="score" fill="#3B82F6" radius={[5, 5, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== 9. RUNTIME TARGET CONSOLE + LIVE ACTIVITY STREAM ==================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-600" /> Today&apos;s Targets ({completedTargetsToday}/{dailyTargets.length})
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Live checklist — toggling immediately updates XP &amp; Readiness</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleGenerateDailyPlan}
                disabled={generatingPlan}
                className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 flex items-center gap-1 disabled:opacity-50"
              >
                <Sparkles className="w-3 h-3" /> {generatingPlan ? 'Generating…' : 'AI Plan'}
              </button>
              <Link to="/daily-targets" className="text-xs text-blue-600 dark:text-blue-400 font-bold hover:underline">
                Manage →
              </Link>
            </div>
          </div>

          <form onSubmit={handleQuickAddTarget} className="flex gap-2">
            <input
              type="text"
              value={quickTargetTitle}
              onChange={(e) => setQuickTargetTitle(e.target.value)}
              placeholder="Quick add today's goal (e.g. Solve 2 DSA problems)..."
              className="flex-1 px-3 py-2 text-xs border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={addingTarget || !quickTargetTitle.trim()}
              className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </form>

          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {dailyTargets && dailyTargets.length > 0 ? (
              dailyTargets.map((target) => (
                <div
                  key={target.id}
                  onClick={() => handleToggleTarget(target.id, target.status)}
                  className="flex items-center gap-3 p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/60 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={target.status === 'COMPLETED'}
                    onChange={() => {}}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                  />
                  <span className={`text-xs font-semibold flex-1 ${target.status === 'COMPLETED' ? 'line-through text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                    {target.title}
                  </span>
                  <span className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-300">
                    {target.targetType || 'TASK'}
                  </span>
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-gray-500">
                Click <strong>AI Plan</strong> above or add your own target to start your streak!
              </div>
            )}
          </div>
        </div>

        <div className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-xl border border-slate-200/80 dark:border-slate-700/75 p-6 rounded-3xl shadow-sm hover:shadow-lg transition-all space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <Activity className="w-5 h-5 text-emerald-500" /> Live Intelligence Stream
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">Real-Time XP &amp; Event Telemetry</p>
            </div>
            <Link to="/analytics-badges" className="text-xs font-bold text-blue-600 hover:underline">
              XP Ledger →
            </Link>
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {recentActivity && recentActivity.length > 0 ? (
              recentActivity.slice(0, 7).map((act, i) => (
                <div key={i} className="p-3 rounded-xl border border-gray-100 dark:border-gray-700/80 bg-gray-50/50 dark:bg-gray-900/40 text-xs flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                    <div>
                      <span className="font-bold text-blue-600 dark:text-blue-400 text-[10px] block uppercase font-mono">{act.type}</span>
                      <p className="text-gray-800 dark:text-gray-200 text-xs mt-0.5">{act.description}</p>
                    </div>
                  </div>
                  {act.xpEarned > 0 && (
                    <span className="text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full shrink-0 font-mono">
                      +{act.xpEarned} XP
                    </span>
                  )}
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-gray-500">
                Activity log will stream events as you analyze resumes, solve targets, practice interviews, and apply to jobs.
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
