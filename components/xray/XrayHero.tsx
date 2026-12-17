"use client"

import { useEffect, useRef, useState } from "react"

type Depth = "surface" | "xray" | "source"

interface Profile {
  _id?: string
  name?: string
  title?: string
  headline?: string
  description?: string
  image?: string
  resumeUrl?: string
}

const MINT = "#4BE3C1"
const PINK = "#FF3D7F"
const R = 200

export default function XrayHero() {
  const [profile, setProfile] = useState<Profile>({})
  const [depth, setDepth] = useState<Depth>("surface")
  const [pos, setPos] = useState({ x: 360, y: 300 })
  const [over, setOver] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((d) => setProfile(d?.data ?? {}))
      .catch(() => {})
  }, [])

  const headline = profile.headline || "I build the part you actually touch."
  const role = profile.title || "Frontend Lead"
  const summary =
    profile.description ||
    "Seven years of Vue, Nuxt, React and Angular. Everything on this page is real, data-driven and open for inspection."

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const lx = e.clientX - rect.left, ly = e.clientY - rect.top
    setPos({ x: Math.round(lx), y: Math.round(ly) })
    setTilt({ x: ((lx - rect.width / 2) / rect.width) * 14, y: ((ly - rect.height / 2) / rect.height) * 10 })
    setOver(true)
  }

  const lensActive = depth === "surface" && over
  const clip =
    depth === "xray"
      ? "inset(0)"
      : lensActive
      ? `circle(${R}px at ${pos.x}px ${pos.y}px)`
      : `circle(0px at ${pos.x}px ${pos.y}px)`

  const depths: { key: Depth; label: string }[] = [
    { key: "surface", label: "Surface" },
    { key: "xray", label: "X-ray" },
    { key: "source", label: "Source" },
  ]

  const mono = "var(--font-mono), 'JetBrains Mono', monospace"
  const display = "var(--x-font-display)"

  return (
    <section
      aria-label="Hero"
      style={{ background: "var(--x-bg)", color: "var(--x-ink)", fontFamily: "var(--font-inter), Inter, sans-serif" }}
    >
      <div style={{ maxWidth: 1360, margin: "0 auto", padding: "22px 40px 0", boxSizing: "border-box" }}>
        {/* depth toggle */}
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 8 }}>
          <div role="group" aria-label="Inspection depth" style={{ display: "flex", gap: 4, padding: 4, border: "1px solid #111", borderRadius: 999 }}>
            {depths.map((d) => {
              const on = depth === d.key
              return (
                <button
                  key={d.key}
                  type="button"
                  onClick={() => setDepth(d.key)}
                  aria-pressed={on}
                  style={{
                    minHeight: 40, padding: "0 16px", border: 0, borderRadius: 999,
                    background: on ? "var(--x-ink)" : "transparent", color: on ? "var(--x-bg)" : "var(--x-ink)",
                    font: `500 13px ${mono}`, cursor: "pointer",
                  }}
                >
                  {d.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => { setOver(false); setTilt({ x: 0, y: 0 }) }}
        style={{ position: "relative", maxWidth: 1360, margin: "0 auto", boxSizing: "border-box", overflow: "hidden", borderRadius: 28, cursor: lensActive ? "none" : "auto" }}
      >
        {/* SURFACE */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 56, padding: "72px 40px 64px", alignItems: "center" }}>
          <div style={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
            <div style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: "var(--x-muted)" }}>{role.toUpperCase()} · LAHORE, PKT</div>
            <h1 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 92, lineHeight: 0.94, letterSpacing: "-0.045em", transform: `translate(${tilt.x}px, ${tilt.y}px)`, transition: "transform .4s cubic-bezier(.2,.7,.2,1)", willChange: "transform" }}>{headline}</h1>
            <p style={{ margin: 0, maxWidth: 540, fontSize: 18, lineHeight: 1.55, color: "var(--x-muted)" }}>{summary}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href="#work" style={{ textDecoration: "none", minHeight: 52, padding: "0 26px", borderRadius: 999, background: "var(--x-accent)", color: "var(--x-on-accent)", display: "inline-flex", alignItems: "center", fontWeight: 600, fontSize: 15 }}>See the work</a>
              <a href={profile.resumeUrl || "#"} style={{ textDecoration: "none", minHeight: 52, padding: "0 26px", borderRadius: 999, border: "1px solid #111", display: "inline-flex", alignItems: "center", fontWeight: 500, fontSize: 15, color: "var(--x-ink)" }}>Download CV</a>
            </div>
            <div style={{ font: `400 12px ${mono}`, color: "var(--x-muted)" }}>◎ move the lens over anything — or pick a depth above</div>
          </div>
          <div style={{ flex: "1 1 360px", maxWidth: 480, width: "100%", position: "relative", display: "flex", justifyContent: "center", alignItems: "flex-end", aspectRatio: "4 / 5" }}>
            {/* glow behind */}
            <div aria-hidden style={{ position: "absolute", inset: "2% 4% 6%", background: "radial-gradient(52% 50% at 50% 42%, var(--x-accent) 0%, transparent 68%)", opacity: 0.5, filter: "blur(54px)", pointerEvents: "none" }} />
            <div aria-hidden style={{ position: "absolute", inset: "14% 18% 2%", background: "radial-gradient(48% 44% at 50% 48%, var(--x-secondary, #7FD6FF) 0%, transparent 70%)", opacity: 0.22, filter: "blur(58px)", pointerEvents: "none" }} />
            {/* ground shadow */}
            <div aria-hidden style={{ position: "absolute", left: "16%", right: "16%", bottom: "2%", height: 26, background: "radial-gradient(50% 100% at 50% 50%, rgba(0,0,0,.32) 0%, transparent 72%)", filter: "blur(6px)", pointerEvents: "none" }} />
            {profile.image ? (
              <img
                src={profile.image}
                alt={profile.name || "Portrait"}
                style={{ position: "relative", width: "100%", height: "100%", objectFit: "contain", objectPosition: "50% 100%", display: "block", filter: "drop-shadow(0 22px 40px rgba(0,0,0,.34))" }}
              />
            ) : (
              <div style={{ width: "100%", aspectRatio: "4 / 5", background: "var(--x-line)", borderRadius: "var(--x-radius-lg)" }} />
            )}
          </div>
        </div>

        {/* X-RAY overlay (clipped to lens) */}
        <div
          aria-hidden
          style={{
            position: "absolute", inset: 0, backgroundColor: "#0B0D10",
            backgroundImage: "repeating-linear-gradient(90deg, rgba(75,227,193,.06) 0 1px, transparent 1px 113px)",
            clipPath: clip, transition: "clip-path .12s ease-out", pointerEvents: "none",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 56, padding: "72px 40px 64px", alignItems: "center" }}>
            <div style={{ flex: "999 1 560px", minWidth: 0, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: MINT, outline: `1px dashed rgba(75,227,193,.6)` }}>{role.toUpperCase()} · LAHORE, PKT</div>
              <h1 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 92, lineHeight: 0.94, letterSpacing: "-0.045em", color: "transparent", WebkitTextStroke: `1px ${MINT}`, outline: `1px dashed rgba(75,227,193,.6)` }}>{headline}</h1>
              <p style={{ margin: 0, maxWidth: 540, fontSize: 18, lineHeight: 1.55, color: "#8FA3A0", outline: `1px dashed rgba(75,227,193,.6)` }}>{summary}</p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <span style={{ minHeight: 52, padding: "0 26px", borderRadius: 999, border: `1px solid ${MINT}`, color: MINT, display: "inline-flex", alignItems: "center", fontWeight: 600, fontSize: 15 }}>See the work</span>
              </div>
            </div>
            <div style={{ flex: "1 1 360px", maxWidth: 440, width: "100%", aspectRatio: "4 / 5", borderRadius: "var(--x-radius-lg)", border: `1px dashed ${MINT}`, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, font: `400 12px ${mono}`, color: MINT }}>
              <span>&lt;ProfileImage /&gt;</span>
              <span style={{ color: "#8FA3A0" }}>4:5 · r22 · lazy</span>
            </div>
          </div>
        </div>

        {/* SOURCE */}
        {depth === "source" && (
          <div style={{ position: "absolute", inset: 0, background: "#0B0D10", display: "flex", flexWrap: "wrap", gap: 24, padding: "56px 40px", boxSizing: "border-box", alignContent: "center" }}>
            <div style={{ flex: "1 1 420px", minWidth: 0, border: "1px solid #23303A", borderRadius: 16, padding: 24, font: `400 14px/1.75 ${mono}`, color: "#C9D6D3" }}>
              <div style={{ color: PINK, marginBottom: 10 }}>GET /api/profile → 200</div>
              <div>{"{"}</div>
              <div style={{ paddingLeft: 20 }}>"_id": <span style={{ color: MINT }}>"{profile._id || "…"}"</span>,</div>
              <div style={{ paddingLeft: 20 }}>"name": <span style={{ color: MINT }}>"{profile.name || "Ali Hamza Rao"}"</span>,</div>
              <div style={{ paddingLeft: 20 }}>"title": <span style={{ color: MINT }}>"{role}"</span>,</div>
              <div style={{ paddingLeft: 20, background: "rgba(75,227,193,.10)" }}>"headline": <span style={{ color: MINT }}>"{headline}"</span></div>
              <div>{"}"}</div>
            </div>
            <div style={{ flex: "1 1 420px", minWidth: 0, border: "1px solid #23303A", borderRadius: 16, padding: 24, font: `400 14px/1.75 ${mono}`, color: "#C9D6D3" }}>
              <div style={{ color: PINK, marginBottom: 10 }}>components/xray/XrayHero.tsx</div>
              <div>&lt;<span style={{ color: MINT }}>Eyebrow</span>&gt;{"{profile.title}"}&lt;/Eyebrow&gt;</div>
              <div style={{ background: "rgba(75,227,193,.10)" }}>&lt;<span style={{ color: MINT }}>HeroTitle</span> text={"{profile.headline}"} /&gt;</div>
              <div>&lt;<span style={{ color: MINT }}>Lede</span>&gt;{"{profile.description}"}&lt;/Lede&gt;</div>
              <div style={{ marginTop: 18, color: "#8FA3A0" }}>// edit it in /admin/profile — this re-renders.</div>
            </div>
          </div>
        )}

        {/* lens ring */}
        {lensActive && (
          <div aria-hidden style={{ position: "absolute", left: pos.x - R, top: pos.y - R, width: R * 2, height: R * 2, borderRadius: "50%", border: "2px solid #111", boxSizing: "border-box", pointerEvents: "none" }}>
            <span style={{ position: "absolute", right: -8, bottom: 12, background: "var(--x-accent)", color: "var(--x-on-accent)", font: `500 11px ${mono}`, padding: "3px 8px", borderRadius: 999 }}>x-ray</span>
          </div>
        )}
      </div>
    </section>
  )
}
