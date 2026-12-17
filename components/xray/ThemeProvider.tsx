"use client"

import { createContext, useContext, useEffect, useMemo, useState } from "react"
import { DEFAULT_THEME, PRESETS, cssVars, onColor, type FontKey, type XTheme } from "@/lib/xray-theme"

interface Ctx {
  theme: XTheme
  setField: <K extends keyof XTheme>(k: K, v: XTheme[K]) => void
  applyPreset: (key: string) => void
  applyBrand: (company: string, brand: string) => void
  reset: () => void
}

const ThemeCtx = createContext<Ctx | null>(null)
export const useXTheme = () => {
  const c = useContext(ThemeCtx)
  if (!c) throw new Error("useXTheme must be used within XrayThemeProvider")
  return c
}

const STORAGE_KEY = "xray-theme"

export default function XrayThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<XTheme>(DEFAULT_THEME)

  // Load saved theme, and honour ?for=&brand= deep links (wear your brand).
  useEffect(() => {
    let next: XTheme | null = null
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) next = { ...DEFAULT_THEME, ...JSON.parse(raw) }
    } catch {}
    try {
      const p = new URLSearchParams(window.location.search)
      const brand = p.get("brand")
      const company = p.get("for")
      if (brand) {
        const hex = brand.startsWith("#") ? brand : `#${brand}`
        next = { ...(next || DEFAULT_THEME), primary: hex, brand: company || undefined }
      }
    } catch {}
    if (next) setTheme(next)
  }, [])

  // Persist.
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(theme)) } catch {}
  }, [theme])

  const api = useMemo<Ctx>(() => ({
    theme,
    setField: (k, v) => setTheme((t) => ({ ...t, [k]: v, preset: "custom" })),
    applyPreset: (key) => setTheme(PRESETS[key] ? { ...PRESETS[key], brand: undefined } : DEFAULT_THEME),
    applyBrand: (company, brand) => setTheme((t) => ({ ...t, primary: brand, brand: company || undefined, preset: "custom" })),
    reset: () => setTheme(DEFAULT_THEME),
  }), [theme])

  const vars = cssVars(theme) as React.CSSProperties

  return (
    <ThemeCtx.Provider value={api}>
      <div style={{ ...vars, minHeight: "100vh", background: "var(--x-bg)", color: "var(--x-ink)", transition: "background-color .35s ease, color .35s ease" }}>
        {theme.brand && (
          <div style={{ background: "var(--x-accent)", color: onColor(theme.primary), textAlign: "center", padding: "8px 16px", fontFamily: "var(--font-mono), monospace", fontSize: 12 }}>
            Previewing in {theme.brand}'s colours — this is your palette on my real components.
          </div>
        )}
        {children}
      </div>
    </ThemeCtx.Provider>
  )
}
