import { useEffect, useRef, useState, ReactNode } from "react"
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom"
import { Brain, Mic, MicOff, Video, BarChart3, Target, Sparkles, PhoneOff, Settings as Cog, History, LayoutDashboard, Play } from "lucide-react"
import ScrollGradientReveal from "@/components/ui/scroll-gradient-reveal"
import { getDashboard, getInterviews, saveInterview, type DashboardStats, type InterviewRecord } from "./api"

function Reveal({ children, i = 0, className = "" }: { children: ReactNode; i?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setOn(true), { threshold: 0.15 })
    if (ref.current) io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`${className} ${on ? "rise" : "opacity-0"}`} style={{ animationDelay: `${i * 90}ms` }}>{children}</div>
}

const Logo = () => <Link to="/" className="flex items-center gap-2 font-semibold"><Brain className="text-[#D9A48C]" size={22} />InterviewAI</Link>

function Landing() {
  const nav = useNavigate()
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  const features = [[Mic, "Voice interviews", "Answer out loud and get follow-ups in real time."], [Target, "Role-based questions", "Frontend, data, product and more."], [BarChart3, "Instant analytics", "Clarity, depth and pacing scored per answer."], [Sparkles, "Actionable feedback", "Rewrites that show how to say it better."]] as const
  return (
    <div>
      <header className="fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-4 mix-blend-normal">
        <div className="glass flex w-full max-w-5xl mx-auto items-center justify-between px-5 py-3 !rounded-full">
          <Logo />
          <nav className="hidden gap-6 text-sm text-[#7A5A4C] md:flex">
            <button onClick={() => go("features")}>Features</button><button onClick={() => go("how")}>How It Works</button>
          </nav>
          <div className="flex items-center gap-3 text-sm">
            <Link to="/login" className="text-[#7A5A4C]">Login</Link>
            <button onClick={() => nav("/signup")} className="btn rounded-full bg-[#B0603F] px-4 py-1.5 font-medium">Get Started</button>
          </div>
        </div>
      </header>

      <div className="relative">
        <ScrollGradientReveal
          beforeColor="#F7F3F0" gradient={["#F1E3DC", "#D9A48C", "#B0603F", "#5E2A1B"]} afterColor="#120A07"
          scrollLength={3} waveHeight={0.6} waveWidth={0.25} wavePosition={0.5} softness={0.38} grain={4} smoothness={0.12}
          beforeText="AI-Based" beforeText2="Interview Platform" afterText="Your AI Interview" afterText2="Practice Studio"
          afterTextColor="#F3F5F9" afterTextColor2="rgba(243, 245, 249, 0.5)" fontSize={72} tabletFontSize={52} phoneFontSize={36}
        />
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-40 -translate-x-1/2 text-[#B0603F] mix-blend-difference" aria-hidden>
          <div className="flex h-9 w-5 justify-center rounded-full border-2 border-current pt-1.5"><span className="h-2 w-1 rounded bg-current" style={{ animation: "drop 1.6s infinite" }} /></div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-28 px-5 py-24">
        <Reveal><div className="glass p-5 md:p-8">
          <p className="mb-4 text-sm text-[#7A5A4C]">Live simulator preview</p>
          <div className="space-y-3">
            <div className="max-w-md rounded-2xl rounded-tl-sm bg-[#B0603F]/25 p-4 text-sm">Walk me through a project where you improved performance. What was the bottleneck?</div>
            <div className="ml-auto max-w-md rounded-2xl rounded-tr-sm bg-black/5 p-4 text-sm">We profiled the dashboard and found re-renders in the chart layer…</div>
          </div>
        </div></Reveal>

        <section id="features"><h2 className="mb-8 text-3xl font-semibold">Everything you need to practice</h2>
          <div className="grid gap-4 sm:grid-cols-2">{features.map(([Icon, t, d], i) => (
            <Reveal key={t} i={i}><div className="glass p-6 transition hover:-translate-y-1 hover:border-[#B0603F]"><Icon className="mb-3 text-[#D9A48C]" /><h3 className="font-medium">{t}</h3><p className="mt-1 text-sm text-[#7A5A4C]">{d}</p></div></Reveal>))}
          </div></section>

        <section id="how"><h2 className="mb-8 text-3xl font-semibold">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">{["Pick a role and difficulty", "Answer the AI interviewer by voice", "Review your score and feedback"].map((s, i) => (
            <Reveal key={s} i={i}><li className="glass list-none p-6"><span className="text-[#B0603F]">Step {i + 1}</span><p className="mt-2">{s}</p></li></Reveal>))}</ol></section>

        <Reveal><section className="glass p-6 md:p-8"><h2 className="mb-6 text-2xl font-semibold">Performance analytics</h2><Bars /></section></Reveal>

        <Reveal className="text-center"><h2 className="text-4xl font-semibold">Ready for the real thing?</h2>
          <button onClick={() => nav("/signup")} className="btn mt-6 rounded-full bg-[#B0603F] px-8 py-3 font-medium">Start Practicing</button></Reveal>
      </main>
      <footer className="border-t border-black/10 px-5 py-8 text-center text-sm text-[#7A5A4C]">© 2026 InterviewAI · Practice interviews with AI</footer>
    </div>
  )
}

function Bars({ data = [62, 71, 68, 80, 86, 91] }: { data?: number[] }) {
  const [go, setGo] = useState(false)
  useEffect(() => { const t = setTimeout(() => setGo(true), 150); return () => clearTimeout(t) }, [])
  return <div className="flex h-40 items-end gap-3">{data.map((v, i) => (
    <div key={i} className="flex-1 rounded-t-lg bg-gradient-to-t from-[#5E2A1B] to-[#D9A48C] transition-all duration-1000" style={{ height: go ? `${v}%` : "0%", transitionDelay: `${i * 80}ms` }} title={`${v}`} />))}</div>
}

function Auth({ mode }: { mode: "login" | "signup" }) {
  const nav = useNavigate()
  return <div className="grid min-h-screen place-items-center p-5"><form onSubmit={(e) => { e.preventDefault(); nav("/app") }} className="glass w-full max-w-sm space-y-4 p-8 rise">
    <Logo /><h1 className="text-2xl font-semibold">{mode === "login" ? "Log in" : "Create your account"}</h1>
    {mode === "signup" && <input required placeholder="Full name" className="w-full rounded-xl bg-black/5 px-4 py-3 outline-none focus:ring-2 ring-[#B0603F]" />}
    <input required type="email" placeholder="Email" className="w-full rounded-xl bg-black/5 px-4 py-3 outline-none focus:ring-2 ring-[#B0603F]" />
    <input required type="password" placeholder="Password" className="w-full rounded-xl bg-black/5 px-4 py-3 outline-none focus:ring-2 ring-[#B0603F]" />
    <button className="btn w-full rounded-xl bg-[#B0603F] py-3 font-medium">{mode === "login" ? "Log in" : "Sign up"}</button>
    <Link className="block text-center text-sm text-[#7A5A4C]" to={mode === "login" ? "/signup" : "/login"}>{mode === "login" ? "Need an account? Sign up" : "Have an account? Log in"}</Link></form></div>
}

function Shell({ children }: { children: ReactNode }) {
  const l = useLocation()
  const items = [["/app", LayoutDashboard, "Dashboard"], ["/app/setup", Play, "New interview"], ["/app/history", History, "History"], ["/app/settings", Cog, "Settings"]] as const
  return <div className="min-h-screen md:flex">
    <aside className="flex gap-1 border-b border-black/10 p-3 md:w-60 md:flex-col md:border-b-0 md:border-r md:p-5"><div className="mb-4 hidden md:block"><Logo /></div>
      {items.map(([to, Icon, t]) => <NavLink key={to} to={to} end className={({ isActive }) => `flex items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${isActive ? "bg-[#B0603F]/30" : "text-[#7A5A4C] hover:bg-black/5"}`}><Icon size={16} />{t}</NavLink>)}</aside>
    <section key={l.pathname} className="rise flex-1 p-5 md:p-10">{children}</section></div>
}

function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    getDashboard().then((data) => { if (active) setStats(data) })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load dashboard.") })
    return () => { active = false }
  }, [])
  return <Shell><h1 className="text-3xl font-semibold">Welcome back</h1>
    {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
    <div className="mt-6 grid gap-4 md:grid-cols-3">{[
      ["Average score", stats ? (stats.averageScore === null ? "—" : `${stats.averageScore}`) : "…"],
      ["Sessions", stats ? `${stats.sessionCount}` : "…"],
      ["Practice time", stats ? `${(stats.totalPracticeMinutes / 60).toFixed(1)} h` : "…"],
    ].map(([a, b]) => <div key={a} className="glass p-5"><p className="text-sm text-[#7A5A4C]">{a}</p><p className="text-3xl font-semibold">{b}</p></div>)}</div>
    <div className="glass mt-4 p-6"><p className="mb-2 text-sm text-[#7A5A4C]">Interview practice</p><p className="text-sm">Completed sessions are saved here and available in your practice history.</p></div>
    <Link to="/app/setup" className="btn mt-6 inline-block rounded-full bg-[#B0603F] px-6 py-3 font-medium">Start an interview</Link></Shell>
}

function Chips({ opts, v, set }: { opts: string[]; v: string; set: (s: string) => void }) {
  return <div className="flex flex-wrap gap-2">{opts.map((o) => <button key={o} onClick={() => set(o)} className={`btn rounded-full border px-4 py-2 text-sm ${v === o ? "border-[#B0603F] bg-[#B0603F]/30" : "border-black/15"}`}>{o}</button>)}</div>
}

function Setup() {
  const nav = useNavigate(); const [role, setRole] = useState("Frontend Engineer"); const [lvl, setLvl] = useState("Medium"); const [dur, setDur] = useState("15 min")
  return <Shell><h1 className="mb-6 text-3xl font-semibold">Interview setup</h1><div className="glass max-w-xl space-y-6 p-6">
    <div><p className="mb-2 text-sm text-[#7A5A4C]">Role</p><Chips v={role} set={setRole} opts={["Frontend Engineer", "Product Manager", "Data Analyst", "UX Designer"]} /></div>
    <div><p className="mb-2 text-sm text-[#7A5A4C]">Difficulty</p><Chips v={lvl} set={setLvl} opts={["Easy", "Medium", "Hard"]} /></div>
    <div><p className="mb-2 text-sm text-[#7A5A4C]">Duration</p><Chips v={dur} set={setDur} opts={["10 min", "15 min", "30 min"]} /></div>
    <button onClick={() => nav("/app/interview", { state: { role, lvl } })} className="btn rounded-full bg-[#B0603F] px-6 py-3 font-medium">Begin interview</button></div></Shell>
}

const qs = ["Tell me about yourself and why this role.", "Describe a hard technical decision you made.", "How do you handle disagreement in a team?", "Where do you want to grow next year?"]

function Live() {
  const nav = useNavigate(); const location = useLocation(); const [q, setQ] = useState(0); const [mic, setMic] = useState(true); const [cam, setCam] = useState(false); const [secs, setSecs] = useState(0)
  const [log, setLog] = useState<[string, string][]>([["AI", qs[0]]]); const [text, setText] = useState(""); const [confirm, setConfirm] = useState(false)
  const [saving, setSaving] = useState(false); const [saveError, setSaveError] = useState("")
  const savingRef = useRef(false)
  const config = location.state as { role?: string; lvl?: string } | null
  const vid = useRef<HTMLVideoElement>(null); const stream = useRef<MediaStream | null>(null)
  useEffect(() => { const t = setInterval(() => setSecs((s) => s + 1), 1000); return () => clearInterval(t) }, [])
  useEffect(() => () => stream.current?.getTracks().forEach((t) => t.stop()), [])
  const toggleCam = async () => {
    if (cam) { stream.current?.getTracks().forEach((t) => t.stop()); setCam(false); return }
    try { stream.current = await navigator.mediaDevices.getUserMedia({ video: true }); setCam(true); setTimeout(() => { if (vid.current) vid.current.srcObject = stream.current }, 0) } catch { alert("Camera permission was denied.") }
  }
  const finishInterview = async (entries: [string, string][]) => {
    if (savingRef.current) return
    savingRef.current = true
    setSaving(true)
    setSaveError("")
    try {
      await saveInterview({
        role: config?.role ?? "Frontend Engineer",
        difficulty: config?.lvl ?? "Medium",
        durationMinutes: Math.max(1, Math.ceil(secs / 60)),
        answers: entries.filter(([speaker]) => speaker === "You").map(([, answer]) => answer),
      })
      nav("/app/results")
    } catch (cause) {
      setSaveError(cause instanceof Error ? cause.message : "Could not save this interview.")
    } finally {
      savingRef.current = false
      setSaving(false)
    }
  }
  const send = () => {
    const answer = text.trim()
    if (!answer || saving) return
    const n = q + 1
    const updatedLog: [string, string][] = [...log, ["You", answer], ...(n < qs.length ? [["AI", qs[n]] as [string, string]] : [])]
    setLog(updatedLog)
    setText("")
    if (n < qs.length) setQ(n)
    else void finishInterview(updatedLog)
  }
  return <Shell><div className="mb-4 flex items-center justify-between"><p className="text-sm text-[#7A5A4C]">Question {Math.min(q + 1, qs.length)} of {qs.length} · {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</p>
    <button onClick={() => setConfirm(true)} disabled={saving} className="btn flex items-center gap-2 rounded-full bg-red-500/80 px-4 py-2 text-sm disabled:opacity-60"><PhoneOff size={16} />End interview</button></div>
    {saveError && <div role="alert" className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-800">{saveError}<button onClick={() => void finishInterview(log)} disabled={saving} className="ml-3 underline">Retry save</button></div>}
    <div className="mb-5 h-1.5 rounded bg-black/5"><div className="h-full rounded bg-[#B0603F] transition-all duration-700" style={{ width: `${(q / qs.length) * 100}%` }} /></div>
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]"><div className="glass flex h-[60vh] flex-col p-4"><div className="flex-1 space-y-3 overflow-y-auto">{log.map(([w, m], i) => <div key={i} className={`max-w-md rounded-2xl p-3 text-sm rise ${w === "AI" ? "bg-[#B0603F]/25" : "ml-auto bg-black/5"}`}>{m}</div>)}</div>
      <div className="mt-3 flex gap-2"><input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Type your answer…" className="flex-1 rounded-xl bg-black/5 px-4 py-2.5 outline-none focus:ring-2 ring-[#B0603F]" /><button onClick={send} disabled={saving} className="btn rounded-xl bg-[#B0603F] px-4 disabled:opacity-60">{saving ? "Saving…" : "Send"}</button></div></div>
      <div className="space-y-3"><div className="glass grid aspect-video place-items-center overflow-hidden">{cam ? <video ref={vid} autoPlay muted playsInline className="h-full w-full object-cover" /> : <Video className="text-black/30" />}</div>
        <div className="flex gap-2"><button onClick={() => setMic(!mic)} className={`btn flex flex-1 items-center justify-center gap-2 rounded-xl py-2.5 text-sm ${mic ? "bg-[#B0603F]" : "bg-black/5"}`}>{mic ? <Mic size={16} /> : <MicOff size={16} />}{mic ? "Mic on" : "Muted"}</button>
          <button onClick={toggleCam} className="btn flex-1 rounded-xl bg-black/5 py-2.5 text-sm">{cam ? "Camera off" : "Camera on"}</button></div></div></div>
    {confirm && <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-5" onClick={() => setConfirm(false)}><div onClick={(e) => e.stopPropagation()} className="glass rise max-w-sm bg-[#F7F3F0] p-6"><p className="font-medium">End this interview now?</p><p className="mt-1 text-sm text-[#7A5A4C]">Your answers so far will be saved.</p><div className="mt-5 flex gap-2"><button onClick={() => void finishInterview(log)} disabled={saving} className="btn rounded-xl bg-red-500/80 px-4 py-2 text-sm disabled:opacity-60">{saving ? "Saving…" : "End interview"}</button><button onClick={() => setConfirm(false)} className="rounded-xl bg-black/5 px-4 py-2 text-sm">Keep going</button></div></div></div>}</Shell>
}

function Results() {
  return <Shell><h1 className="text-3xl font-semibold">Interview results</h1>
    <div className="mt-6 grid gap-4 md:grid-cols-4">{[["Overall", 86], ["Clarity", 90], ["Depth", 78], ["Confidence", 84]].map(([a, b]) => <div key={a as string} className="glass p-5"><p className="text-sm text-[#7A5A4C]">{a}</p><p className="text-3xl font-semibold">{b}</p></div>)}</div>
    <div className="glass mt-4 space-y-3 p-6"><h2 className="font-medium">Feedback report</h2>
      {["Strong: you used a clear situation → action → result structure.", "Improve: add numbers to your impact (latency, users, revenue).", "Improve: shorten your intro to under 45 seconds."].map((t) => <p key={t} className="text-sm text-[#7A5A4C]">{t}</p>)}</div>
    <Link to="/app/setup" className="btn mt-6 inline-block rounded-full bg-[#B0603F] px-6 py-3 font-medium">Practice again</Link></Shell>
}

function HistoryPage() {
  const [interviews, setInterviews] = useState<InterviewRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    getInterviews().then((records) => { if (active) setInterviews(records) })
      .catch((cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : "Could not load interview history.") })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])
  return <Shell><h1 className="mb-6 text-3xl font-semibold">Practice history</h1>
    {error && <p role="alert" className="mb-4 text-sm text-red-700">{error}</p>}
    {loading ? <p className="text-sm text-[#7A5A4C]">Loading interview history…</p> : interviews.length ? <div className="space-y-3">{interviews.map((interview) => <div key={interview.id} className="glass flex items-center justify-between p-4"><div><p>{interview.role}</p><p className="text-sm text-[#7A5A4C]">{interview.difficulty} · {new Date(interview.createdAt).toLocaleDateString()} · {interview.answerCount} answers</p></div><span className="text-sm text-[#7A5A4C]">{interview.durationMinutes} min</span></div>)}</div> : !error && <p className="text-sm text-[#7A5A4C]">No interviews saved yet. Start practicing to see your history here.</p>}
  </Shell>
}

function SettingsPage() {
  const [on, setOn] = useState({ Reminders: true, "Weekly summary": false, "Reduce motion": false })
  return <Shell><h1 className="mb-6 text-3xl font-semibold">Settings</h1><div className="glass max-w-md divide-y divide-black/10">{(Object.keys(on) as (keyof typeof on)[]).map((k) => <label key={k} className="flex cursor-pointer items-center justify-between p-4">{k}<input type="checkbox" checked={on[k]} onChange={() => setOn({ ...on, [k]: !on[k] })} className="h-5 w-5 accent-[#B0603F]" /></label>)}</div></Shell>
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} /><Route path="/login" element={<Auth mode="login" />} /><Route path="/signup" element={<Auth mode="signup" />} />
    <Route path="/app" element={<Dashboard />} /><Route path="/app/setup" element={<Setup />} /><Route path="/app/interview" element={<Live />} />
    <Route path="/app/results" element={<Results />} /><Route path="/app/history" element={<HistoryPage />} /><Route path="/app/settings" element={<SettingsPage />} />
  </Routes>
}
