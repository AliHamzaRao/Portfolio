"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import XrayThemeProvider from "@/components/xray/ThemeProvider"
import ThemeCustomizer from "@/components/xray/ThemeCustomizer"
import { ShatterProvider, useShatter } from "@/components/xray/ShatterTransition"

interface Project {
  _id: string; title: string; tagline?: string; role?: string
  kind?: string; description?: string; fullDescription?: string
  technologies?: string[]; images?: string[]; liveUrl?: string; githubUrl?: string
}

const mono = "var(--font-mono), 'JetBrains Mono', monospace"
const display = "var(--x-font-display)"

function Detail() {
  const { go } = useShatter()
  const params = useParams()
  const id = Array.isArray(params?.id) ? params.id[0] : (params?.id as string)
  const [p, setP] = useState<Project | null>(null)
  const [missing, setMissing] = useState(false)

  useEffect(() => {
    if (!id) return
    fetch(`/api/projects/${id}`).then((r) => r.json())
      .then((d) => { d?.success ? setP(d.data) : setMissing(true) })
      .catch(() => setMissing(true))
  }, [id])

  if (missing) return <div style={{ padding: 80, textAlign: "center", color: "var(--x-muted)", fontFamily: mono }}>Project not found. <a href="/#work" style={{ color: "var(--x-accent)" }}>← back to work</a></div>
  if (!p) return <div style={{ padding: 80, textAlign: "center", color: "var(--x-muted)", fontFamily: mono }}>Loading…</div>

  const shots = (p.images || []).filter((s) => s && !s.includes("placeholder.svg"))
  const body = p.fullDescription || p.description || ""

  return (
    <div style={{ maxWidth: 1000, margin: "0 auto", padding: "40px 40px 80px", boxSizing: "border-box", fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      <button type="button" onClick={(e) => go("/#work", e.clientX, e.clientY)} style={{ background: "none", border: 0, cursor: "pointer", padding: 0, font: `500 13px ${mono}`, color: "var(--x-muted)" }}>← All work</button>

      <div style={{ marginTop: 32, display: "flex", flexWrap: "wrap", gap: 16, alignItems: "baseline", justifyContent: "space-between" }}>
        <h1 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 64, lineHeight: 0.98, letterSpacing: "-0.04em" }}>{p.title}</h1>
        <span style={{ font: `500 12px ${mono}`, color: "var(--x-muted)", textTransform: "uppercase" }}>{p.kind}</span>
      </div>
      {p.tagline && <p style={{ margin: "16px 0 0", fontSize: 20, lineHeight: 1.5, color: "var(--x-muted)", maxWidth: 680 }}>{p.tagline}</p>}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
        {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none", minHeight: 48, padding: "0 22px", borderRadius: 999, background: "var(--x-accent)", color: "var(--x-on-accent)", display: "inline-flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14 }}>Visit live ↗</a>}
        {p.githubUrl && <a href={p.githubUrl} target="_blank" rel="noreferrer" style={{ textDecoration: "none", minHeight: 48, padding: "0 22px", borderRadius: 999, border: "1px solid var(--x-ink)", color: "var(--x-ink)", display: "inline-flex", alignItems: "center", fontWeight: 500, fontSize: 14 }}>GitHub ↗</a>}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 1, background: "var(--x-line)", border: "1px solid var(--x-line)", borderRadius: "var(--x-radius)", overflow: "hidden", margin: "40px 0" }}>
        {[["ROLE", p.role || "—"], ["GROUP", p.kind || "—"], ["STACK", (p.technologies || []).length + " techs"]].map(([l, v]) => (
          <div key={l} style={{ background: "var(--x-bg)", padding: 18 }}>
            <div style={{ font: `500 10px ${mono}`, color: "var(--x-muted)" }}>{l}</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4, textTransform: l === "GROUP" ? "capitalize" : "none" }}>{v}</div>
          </div>
        ))}
      </div>

      {shots.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginBottom: 40 }}>
          {shots.map((s, i) => (
            <img key={i} src={s} alt={`${p.title} screenshot ${i + 1}`} style={{ width: "100%", borderRadius: "var(--x-radius-lg)", border: "1px solid var(--x-line)", display: "block" }} />
          ))}
        </div>
      )}

      {body && (
        <div style={{ maxWidth: 680 }}>
          <h2 style={{ fontFamily: display, fontWeight: 600, fontSize: 28, letterSpacing: "-0.02em" }}>The work</h2>
          <p style={{ fontSize: 18, lineHeight: 1.7, color: "var(--x-muted)", whiteSpace: "pre-line" }}>{body}</p>
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 32 }}>
        {(p.technologies || []).map((t) => (
          <span key={t} style={{ font: `500 12px ${mono}`, color: "var(--x-ink)", border: "1px solid var(--x-line)", borderRadius: 999, padding: "6px 12px" }}>{t}</span>
        ))}
      </div>
    </div>
  )
}

export default function ProjectDetailPage() {
  return (
    <XrayThemeProvider>
      <ShatterProvider>
        <Detail />
        <ThemeCustomizer />
      </ShatterProvider>
    </XrayThemeProvider>
  )
}
