// Live theme system for the /v2 (X-Ray) site: presets + "Wear your brand".
export type FontKey = "grotesk" | "serif" | "tight"

export interface XTheme {
  preset: string
  bg: string
  surface: string
  ink: string
  muted: string
  line: string
  primary: string
  secondary: string
  font: FontKey
  radius: number
  brand?: string // company name for "wear your brand"
}

export const FONTS: Record<FontKey, { name: string; css: string }> = {
  grotesk: { name: "Grotesk", css: "var(--font-display), 'Bricolage Grotesque', sans-serif" },
  serif: { name: "Serif", css: "var(--font-fraunces), 'Fraunces', serif" },
  tight: { name: "Tight", css: "var(--font-tight), 'Inter Tight', sans-serif" },
}

export const PRESETS: Record<string, XTheme> = {
  paper: { preset: "paper", bg: "#EAECF2", surface: "#FFFFFF", ink: "#111111", muted: "#55544F", line: "#D7DAE3", primary: "#111111", secondary: "#4BE3C1", font: "grotesk", radius: 8 },
  ink: { preset: "ink", bg: "#0F0F10", surface: "#18181A", ink: "#EDEDEA", muted: "#A3A29D", line: "#2C2C30", primary: "#C8F03C", secondary: "#7FD6FF", font: "tight", radius: 2 },
  blueprint: { preset: "blueprint", bg: "#0E2A47", surface: "#123457", ink: "#E8F1FA", muted: "#A7C1DA", line: "#2A5682", primary: "#7FD6FF", secondary: "#FF9F7F", font: "tight", radius: 0 },
  gallery: { preset: "gallery", bg: "#FBFAF7", surface: "#FFFFFF", ink: "#1B1A17", muted: "#5F5C55", line: "#E4E1DA", primary: "#B4232C", secondary: "#1F4D3A", font: "serif", radius: 14 },
}

export const DEFAULT_THEME: XTheme = PRESETS.paper

function toRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "")
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
function lum(hex: string): number {
  return toRgb(hex)
    .map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4) })
    .reduce((a, v, i) => a + v * [0.2126, 0.7152, 0.0722][i], 0)
}
export function ratio(a: string, b: string): number {
  const x = lum(a), y = lum(b)
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
// Readable text color (black or white) for a given background.
export function onColor(bg: string): string {
  return ratio(bg, "#FFFFFF") >= ratio(bg, "#111111") ? "#FFFFFF" : "#111111"
}

// Build the CSS custom properties a themed subtree reads.
export function cssVars(t: XTheme): Record<string, string> {
  return {
    "--x-bg": t.bg,
    "--x-surface": t.surface,
    "--x-ink": t.ink,
    "--x-muted": t.muted,
    "--x-line": t.line,
    "--x-accent": t.primary,
    "--x-on-accent": onColor(t.primary),
    "--x-secondary": t.secondary,
    "--x-radius": `${t.radius}px`,
    "--x-radius-lg": `${t.radius + 6}px`,
    "--x-font-display": FONTS[t.font].css,
  }
}
