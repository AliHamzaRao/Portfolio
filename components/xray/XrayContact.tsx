"use client"

import { useEffect, useState } from "react"

interface Social { platform: string; url: string }
interface Profile {
  name?: string
  email?: string
  phone?: string
  location?: string
  resumeUrl?: string
  socialLinks?: Social[]
}

const mono = "var(--font-mono), 'JetBrains Mono', monospace"
const display = "var(--x-font-display)"

// Awards: static for now — the one piece still to be made admin-editable.
const FALLBACK_AWARDS = [
  { when: "2025", title: "Custimoo Dev of the Quarter", note: "Inaugural recipient — first engineer recognised, for cross-product technical ownership and architectural leadership." },
  { when: "OCT 2025", title: "Techscale Dev of the Month", note: "Selected over more tenured teammates for delivery quality and engineering impact." },
  { when: "2024 →", title: "Frontend Lead", note: "Appointed by the CTO to a 6-person cross-functional leadership team driving technical direction." },
]

export default function XrayContact() {
  const [p, setP] = useState<Profile>({})
  const [awards, setAwards] = useState<{ when: string; title: string; note: string }[]>(FALLBACK_AWARDS)
  useEffect(() => {
    fetch("/api/profile").then((r) => r.json()).then((d) => setP(d?.data ?? {})).catch(() => {})
    fetch("/api/awards").then((r) => r.json()).then((d) => { if (Array.isArray(d?.data) && d.data.length) setAwards(d.data) }).catch(() => {})
  }, [])

  const contacts = [
    { label: "EMAIL", value: p.email || "hamzaraoa010@gmail.com", href: `mailto:${p.email || "hamzaraoa010@gmail.com"}` },
    { label: "PHONE", value: p.phone || "+92 311 4637356", href: `tel:${(p.phone || "").replace(/\s/g, "")}` },
    ...((p.socialLinks || []).map((s) => ({ label: s.platform.toUpperCase(), value: `${s.platform} ↗`, href: s.url }))),
  ]

  return (
    <section id="contact" style={{ background: "var(--x-bg)", color: "var(--x-ink)", fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      <div style={{ maxWidth: 1360, margin: "0 auto", padding: "64px 40px 72px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 64 }}>
        {/* recognition */}
        <div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: 16, marginBottom: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <span style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: "var(--x-muted)" }}>03 · RECOGNITION</span>
              <h2 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 56, lineHeight: 0.95, letterSpacing: "-0.035em" }}>Measured, not claimed.</h2>
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
            {awards.map((a) => (
              <article key={a.title} style={{ background: "var(--x-surface)", border: "1px solid var(--x-line)", borderRadius: "var(--x-radius-lg)", padding: 24, display: "flex", flexDirection: "column", gap: 10, minHeight: 180 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ font: `500 12px ${mono}`, color: "#FF3D7F" }}>{a.when}</span>
                  <span aria-hidden style={{ width: 28, height: 28, borderRadius: "50%", background: "#0B0D10", color: "#4BE3C1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>★</span>
                </div>
                <span style={{ fontFamily: display, fontWeight: 600, fontSize: 22, lineHeight: 1.1 }}>{a.title}</span>
                <span style={{ fontSize: 14, lineHeight: 1.5, color: "var(--x-muted)" }}>{a.note}</span>
              </article>
            ))}
          </div>
        </div>

        {/* contact */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
          <span style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: "var(--x-muted)" }}>04 · LET'S TALK</span>
          <h2 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 72, lineHeight: 0.95, letterSpacing: "-0.04em", maxWidth: 820 }}>Build something people get on the first try.</h2>
          <p style={{ margin: 0, maxWidth: 560, fontSize: 18, lineHeight: 1.6, color: "var(--x-muted)" }}>Open to senior frontend, frontend lead and design-engineering roles. Tell me what you're building — I'll tell you where the hard UI problems are.</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, maxWidth: 680 }}>
            {contacts.map((c) => (
              <a key={c.label} href={c.href} style={{ textDecoration: "none", display: "flex", flexDirection: "column", gap: 4, padding: "14px 16px", background: "var(--x-surface)", border: "1px solid var(--x-line)", borderRadius: 12, color: "var(--x-ink)" }}>
                <span style={{ font: `500 11px ${mono}`, color: "var(--x-muted)" }}>{c.label}</span>
                <span style={{ fontSize: 15, fontWeight: 500 }}>{c.value}</span>
              </a>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 6 }}>
            <a href={`mailto:${p.email || "hamzaraoa010@gmail.com"}`} style={{ textDecoration: "none", minHeight: 52, padding: "0 26px", borderRadius: 999, background: "var(--x-accent)", color: "var(--x-on-accent)", display: "inline-flex", alignItems: "center", gap: 10, fontWeight: 600, fontSize: 15 }}>Start a conversation →</a>
            {p.resumeUrl && <a href={p.resumeUrl} style={{ textDecoration: "none", minHeight: 52, padding: "0 26px", borderRadius: 999, border: "1px solid #111", display: "inline-flex", alignItems: "center", fontWeight: 500, fontSize: 15, color: "var(--x-ink)" }}>Download CV</a>}
          </div>
        </div>

        <footer style={{ borderTop: "1px solid var(--x-line)", paddingTop: 20, display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, font: `400 13px ${mono}`, color: "var(--x-muted)" }}>
          <span>© 2026 {p.name || "Ali Hamza Rao"}</span>
          <span>Built to be inspected — right-click, view source.</span>
        </footer>
      </div>
    </section>
  )
}
