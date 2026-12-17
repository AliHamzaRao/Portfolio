"use client"

import { useEffect, useState } from "react"

interface Exp { _id: string; title: string; company: string; period: string; description: string; order?: number }
interface Edu { _id: string; degree: string; institution: string; period: string; description?: string; order?: number }

const mono = "var(--font-mono), 'JetBrains Mono', monospace"
const display = "var(--x-font-display)"

export default function XrayExperience() {
  const [exp, setExp] = useState<Exp[]>([])
  const [edu, setEdu] = useState<Edu[]>([])

  useEffect(() => {
    fetch("/api/experiences").then((r) => r.json()).then((d) => setExp(Array.isArray(d?.data) ? d.data : [])).catch(() => {})
    fetch("/api/education").then((r) => r.json()).then((d) => setEdu(Array.isArray(d?.data) ? d.data : [])).catch(() => {})
  }, [])

  return (
    <section id="experience" style={{ background: "var(--x-bg)", color: "var(--x-ink)", fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      <div style={{ maxWidth: 1360, margin: "0 auto", padding: "40px 40px 72px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
          <span style={{ font: `500 12px ${mono}`, letterSpacing: ".08em", color: "var(--x-muted)" }}>01 · TRACK RECORD</span>
          <h2 style={{ margin: 0, fontFamily: display, fontWeight: 600, fontSize: 56, lineHeight: 0.95, letterSpacing: "-0.035em" }}>Where I've shipped.</h2>
        </div>

        <div style={{ borderTop: "1px solid #111" }}>
          {exp.map((e) => (
            <div key={e._id} style={{ display: "grid", gridTemplateColumns: "minmax(0,1.4fr) minmax(0,1fr) minmax(0,2fr)", gap: 20, padding: "20px 0", borderBottom: "1px solid var(--x-line)", alignItems: "baseline" }}>
              <span style={{ fontFamily: display, fontWeight: 600, fontSize: 20, letterSpacing: "-0.01em" }}>{e.title}</span>
              <span style={{ fontSize: 14, color: "var(--x-muted)" }}>{e.company}<br /><span style={{ font: `400 12px ${mono}`, color: "var(--x-muted)" }}>{e.period}</span></span>
              <span style={{ fontSize: 14, lineHeight: 1.55, color: "var(--x-muted)" }}>{e.description}</span>
            </div>
          ))}
        </div>

        {edu.length > 0 && (
          <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 24 }}>
            {edu.map((d) => (
              <div key={d._id} style={{ borderTop: "1px solid #111", paddingTop: 14, display: "flex", flexDirection: "column", gap: 6 }}>
                <span style={{ font: `500 11px ${mono}`, color: "var(--x-muted)" }}>{d.period}</span>
                <span style={{ fontFamily: display, fontSize: 18 }}>{d.degree}</span>
                <span style={{ fontSize: 13, color: "var(--x-muted)" }}>{d.institution}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
