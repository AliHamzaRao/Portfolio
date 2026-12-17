"use client"

import { useEffect, useRef, useState } from "react"
import { FONTS, PRESETS, onColor, ratio, type FontKey } from "@/lib/xray-theme"
import { useXTheme } from "./ThemeProvider"

const mono = "var(--font-mono), 'JetBrains Mono', monospace"

export default function ThemeCustomizer() {
  const { theme, setField, applyPreset, applyBrand, reset } = useXTheme()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false) }
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey) }
  }, [open])
  const [tab, setTab] = useState<"theme" | "brand">("theme")
  const [company, setCompany] = useState("")
  const [brandColor, setBrandColor] = useState("#2F6BFF")

  const presetKeys = Object.keys(PRESETS)
  const fontKeys = Object.keys(FONTS) as FontKey[]
  const contrast = ratio(brandColor, "#FFFFFF") >= ratio(brandColor, "#111111")
    ? ratio(brandColor, "#FFFFFF") : ratio(brandColor, "#111111")

  return (
    <div ref={rootRef} style={{ position: "fixed", right: 20, bottom: 20, zIndex: 60, fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      {open && (
        <div style={{ width: 320, maxWidth: "calc(100vw - 40px)", background: "var(--x-surface)", color: "var(--x-ink)", border: "1px solid var(--x-line)", borderRadius: 16, boxShadow: "0 20px 50px rgba(0,0,0,.25)", overflow: "hidden", marginBottom: 12 }}>
          <div style={{ display: "flex", borderBottom: "1px solid var(--x-line)" }}>
            {(["theme", "brand"] as const).map((t) => (
              <button key={t} type="button" onClick={() => setTab(t)} style={{ flex: 1, padding: "12px 0", border: 0, background: tab === t ? "var(--x-bg)" : "transparent", color: "var(--x-ink)", font: `500 13px ${mono}`, cursor: "pointer" }}>
                {t === "theme" ? "Theme" : "Wear your brand"}
              </button>
            ))}
          </div>

          {tab === "theme" ? (
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 18 }}>
              <div>
                <div style={{ font: `500 11px ${mono}`, color: "var(--x-muted)", marginBottom: 8 }}>PRESET</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {presetKeys.map((k) => {
                    const p = PRESETS[k]; const on = theme.preset === k
                    return (
                      <button key={k} type="button" onClick={() => applyPreset(k)} aria-pressed={on} style={{ display: "flex", alignItems: "center", gap: 6, minHeight: 36, padding: "0 10px", borderRadius: 999, border: `1px solid ${on ? "var(--x-ink)" : "var(--x-line)"}`, background: "transparent", color: "var(--x-ink)", fontSize: 12, cursor: "pointer", textTransform: "capitalize" }}>
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: p.bg, border: "1px solid var(--x-line)" }} />
                        <span style={{ width: 12, height: 12, borderRadius: "50%", background: p.primary }} />
                        {k}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <label style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>Primary
                  <span style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--x-line)", borderRadius: 8, padding: "4px 8px", minHeight: 40 }}>
                    <input type="color" value={theme.primary} onChange={(e) => setField("primary", e.target.value)} aria-label="Primary colour" style={{ width: 26, height: 26, border: 0, background: "transparent", padding: 0 }} />
                    <span style={{ font: `400 12px ${mono}` }}>{theme.primary}</span>
                  </span>
                </label>
                <label style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>Secondary
                  <span style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--x-line)", borderRadius: 8, padding: "4px 8px", minHeight: 40 }}>
                    <input type="color" value={theme.secondary} onChange={(e) => setField("secondary", e.target.value)} aria-label="Secondary colour" style={{ width: 26, height: 26, border: 0, background: "transparent", padding: 0 }} />
                    <span style={{ font: `400 12px ${mono}` }}>{theme.secondary}</span>
                  </span>
                </label>
              </div>

              <div>
                <div style={{ font: `500 11px ${mono}`, color: "var(--x-muted)", marginBottom: 8 }}>TYPE</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {fontKeys.map((k) => {
                    const on = theme.font === k
                    return (
                      <button key={k} type="button" onClick={() => setField("font", k)} aria-pressed={on} style={{ flex: 1, minHeight: 40, borderRadius: 8, border: `1px solid ${on ? "var(--x-ink)" : "var(--x-line)"}`, background: on ? "var(--x-ink)" : "transparent", color: on ? "var(--x-bg)" : "var(--x-ink)", fontFamily: FONTS[k].css, fontSize: 15, cursor: "pointer" }}>{FONTS[k].name}</button>
                    )
                  })}
                </div>
              </div>

              <label style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>Corner radius · {theme.radius}px
                <input type="range" min={0} max={18} value={theme.radius} onChange={(e) => setField("radius", Number(e.target.value))} />
              </label>

              <button type="button" onClick={reset} style={{ minHeight: 40, borderRadius: 999, border: "1px solid var(--x-line)", background: "transparent", color: "var(--x-muted)", font: `500 12px ${mono}`, cursor: "pointer" }}>Reset to default</button>
              <p style={{ margin: 0, font: `400 11px ${mono}`, color: "var(--x-muted)" }}>Saved on your device only.</p>
            </div>
          ) : (
            <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 14 }}>
              <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: "var(--x-muted)" }}>Hiring? See me in your colours. I'll re-skin this whole site in your brand.</p>
              <label style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>Your company
                <input value={company} onChange={(e) => setCompany(e.target.value.slice(0, 32))} placeholder="Company name" style={{ minHeight: 42, border: "1px solid var(--x-line)", borderRadius: 8, padding: "0 12px", fontSize: 15, background: "var(--x-bg)", color: "var(--x-ink)" }} />
              </label>
              <label style={{ fontSize: 12, display: "flex", flexDirection: "column", gap: 6 }}>Brand colour
                <span style={{ display: "flex", alignItems: "center", gap: 10, border: "1px solid var(--x-line)", borderRadius: 8, padding: "6px 10px", minHeight: 42 }}>
                  <input type="color" value={brandColor} onChange={(e) => setBrandColor(e.target.value)} aria-label="Brand colour" style={{ width: 30, height: 30, border: 0, background: "transparent", padding: 0 }} />
                  <span style={{ font: `400 13px ${mono}` }}>{brandColor.toUpperCase()}</span>
                  <span style={{ marginLeft: "auto", font: `400 11px ${mono}`, color: contrast >= 4.5 ? "#1F7a4d" : "#b4232c" }}>{contrast.toFixed(1)}:1 {contrast >= 4.5 ? "✓" : "low"}</span>
                </span>
              </label>
              <button type="button" onClick={() => applyBrand(company, brandColor)} style={{ minHeight: 44, borderRadius: 999, border: 0, background: brandColor, color: onColor(brandColor), fontWeight: 600, fontSize: 14, cursor: "pointer" }}>Re-skin the site</button>
              <button type="button" onClick={reset} style={{ minHeight: 38, borderRadius: 999, border: "1px solid var(--x-line)", background: "transparent", color: "var(--x-muted)", font: `500 12px ${mono}`, cursor: "pointer" }}>Back to default</button>
            </div>
          )}
        </div>
      )}
      <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Customize theme" style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 18px", borderRadius: 999, border: "1px solid var(--x-line)", background: "var(--x-surface)", color: "var(--x-ink)", font: `600 13px ${mono}`, cursor: "pointer", boxShadow: "0 10px 30px rgba(0,0,0,.18)" }}>
        <span style={{ width: 14, height: 14, borderRadius: "50%", background: "var(--x-accent)" }} />
        {open ? "Close" : "Theme"}
      </button>
    </div>
  )
}
