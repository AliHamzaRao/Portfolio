"use client"

import { useEffect, useState } from "react"
import { useShatter } from "@/components/xray/ShatterTransition"

interface Project {
  _id: string
  title: string
  tagline?: string
  description?: string
  fullDescription?: string
  role?: string
  kind?: "team" | "own" | "healthcare" | "archive"
  technologies?: string[]
  images?: string[]
  liveUrl?: string
  githubUrl?: string
  visible?: boolean
  order?: number
}

const MINT = "#4BE3C1"
const PINK = "#FF3D7F"
const mono = "var(--font-mono), 'JetBrains Mono', monospace"
const display = "var(--x-font-display)"
const KIND_LABEL: Record<string, string> = { team: "TEAM", own: "OWN", healthcare: "HEALTHCARE", archive: "ARCHIVE" }

function CaseCard({ p }: { p: Project }) {
  const { go } = useShatter()
  const [open, setOpen] = useState(false)
  const shot = p.images && p.images.length > 0 ? p.images[0] : null
  const body = p.fullDescription || p.description || ""
  return (
    <article style={{ position: "relative", borderRadius: "var(--x-radius-lg)", border: `1px solid ${open ? "#0B0D10" : "var(--x-line)"}`, overflow: "hidden", background: open ? "#0B0D10" : "var(--x-surface)", color: open ? "#E6EEEC" : "var(--x-ink)", minHeight: 440 }}>
      {!open ? (
        <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
          {shot ? (
            <img src={shot} alt={p.title} style={{ margin: 14, borderRadius: 14, width: "calc(100% - 28px)", height: 240, objectFit: "cover" }} />
          ) : (
            <div aria-hidden style={{ margin: 14, borderRadius: 14, background: "var(--x-line)", height: 240, display: "flex", alignItems: "center", justifyContent: "center", font: `400 12px ${mono}`, color: "var(--x-muted)" }}>Screenshot</div>
          )}
          <div style={{ padding: "4px 22px 22px", display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
              <span style={{ fontFamily: display, fontWeight: 600, fontSize: 24, letterSpacing: "-0.01em" }}>{p.title}</span>
              <span style={{ font: `500 11px ${mono}`, color: "var(--x-muted)" }}>{KIND_LABEL[p.kind || "own"]}</span>
            </div>
            <span style={{ fontSize: 15, lineHeight: 1.5, color: "var(--x-muted)" }}>{p.tagline || p.description}</span>
            <a href={`/projects/${p._id}`} onClick={(e) => { e.preventDefault(); go(`/projects/${p._id}`, e.clientX, e.clientY) }} style={{ marginTop: 8, alignSelf: "flex-start", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6, minHeight: 40, padding: "0 16px", borderRadius: 999, border: "1px solid var(--x-ink)", color: "var(--x-ink)", font: `600 13px var(--font-inter), Inter, sans-serif` }}>View case study →</a>
          </div>
        </div>
      ) : (
        <div style={{ height: "100%", boxSizing: "border-box", padding: 22, display: "flex", flexDirection: "column", gap: 16, backgroundImage: "repeating-linear-gradient(90deg, rgba(75,227,193,.06) 0 1px, transparent 1px 48px)", fontFamily: mono }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#8FA3A0" }}><span>project/{p._id.slice(-6)}</span><span>{KIND_LABEL[p.kind || "own"]}</span></div>
          <span style={{ fontFamily: display, fontWeight: 600, fontSize: 24, color: "transparent", WebkitTextStroke: `1px ${MINT}` }}>{p.title}</span>
          <div style={{ display: "grid", gridTemplateColumns: "72px minmax(0, 1fr)", gap: "10px 12px", fontSize: 13, lineHeight: 1.5 }}>
            <span style={{ color: PINK }}>role</span><span style={{ color: "#E6EEEC" }}>{p.role || "—"}</span>
            <span style={{ color: PINK }}>stack</span><span style={{ color: MINT }}>{(p.technologies || []).join(" · ")}</span>
            <span style={{ color: PINK }}>note</span><span style={{ color: "#8FA3A0" }}>{body.slice(0, 160)}</span>
          </div>
          {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" style={{ color: MINT, fontSize: 12 }}>{p.liveUrl.replace(/^https?:\/\//, "")} ↗</a>}
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} aria-pressed={open} style={{ position: "absolute", right: 14, top: 14, minHeight: 40, padding: "0 14px", borderRadius: 999, border: `1px solid ${open ? MINT : "var(--x-ink)"}`, background: open ? MINT : "var(--x-surface)", color: "var(--x-ink)", font: `500 12px ${mono}`, cursor: "pointer" }}>{open ? "× close" : "⊕ x-ray"}</button>
    </article>
  )
}

export default function XrayProjects() {
  const [projects, setProjects] = useState<Project[]>([])

  useEffect(() => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((d) => setProjects(Array.isArray(d?.data) ? d.data : []))
      .catch(() => {})
  }, [])

  const visible = projects
    .filter((p) => p.visible !== false && p.kind !== "archive")
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  return (
    <section id="work" style={{ background: "var(--x-bg)", color: "var(--x-ink)", fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      <div style={{ maxWidth: 1360, margin: "0 auto", padding: "88px 40px 64px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 20, marginBottom: 36 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: "var(--x-muted)" }}>02 · CASE FILES</span>
            <h2 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 64, lineHeight: 0.95, letterSpacing: "-0.04em" }}>Open any of them.</h2>
          </div>
          <p style={{ margin: 0, maxWidth: 360, fontSize: 16, lineHeight: 1.55, color: "var(--x-muted)" }}>The front of each file is what users saw. Flip it to x-ray for my role, the stack and the record it's rendered from.</p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))", gap: 20 }}>
          {visible.map((p) => <CaseCard key={p._id} p={p} />)}
        </div>
      </div>
    </section>
  )
}
