"use client"

import type React from "react"
import { useRouter, usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import Link from "next/link"
import {
  LayoutDashboard, User, Briefcase, Code, GraduationCap, Award,
  Settings, LogOut, FileText, MessageSquare, Globe, ArrowLeft, ExternalLink,
} from "lucide-react"

// X-Ray ("inside the lens") admin theme — overrides the shadcn tokens for this subtree,
// so every admin page (projects, forms, etc.) adopts the dark inspection look.
const XRAY_VARS = {
  "--background": "220 13% 5%",
  "--foreground": "160 18% 92%",
  "--card": "220 8% 10%",
  "--card-foreground": "160 18% 92%",
  "--popover": "220 8% 10%",
  "--popover-foreground": "160 18% 92%",
  "--primary": "167 73% 59%",
  "--primary-foreground": "220 13% 5%",
  "--secondary": "220 8% 16%",
  "--secondary-foreground": "160 18% 92%",
  "--muted": "220 8% 14%",
  "--muted-foreground": "165 11% 62%",
  "--accent": "220 8% 16%",
  "--accent-foreground": "160 18% 92%",
  "--destructive": "345 85% 62%",
  "--destructive-foreground": "0 0% 100%",
  "--border": "202 22% 18%",
  "--input": "202 22% 18%",
  "--ring": "167 73% 59%",
} as React.CSSProperties

const MONO = "var(--font-mono), 'JetBrains Mono', monospace"
const GRID = "repeating-linear-gradient(90deg, rgba(75,227,193,.05) 0 1px, transparent 1px 113px)"

const COLLECTIONS = [
  { href: "/admin/profile", label: "profile", icon: User },
  { href: "/admin/projects", label: "projects", icon: Code },
  { href: "/admin/experiences", label: "experiences", icon: Briefcase },
  { href: "/admin/education", label: "education", icon: GraduationCap },
  { href: "/admin/skills", label: "skills", icon: Award },
  { href: "/admin/testimonials", label: "testimonials", icon: MessageSquare },
  { href: "/admin/awards", label: "awards", icon: Award },
]
const SITE = [
  { href: "/admin/socials", label: "social links", icon: Globe },
  { href: "/admin/resume", label: "resume", icon: FileText },
  { href: "/admin/settings", label: "theme & settings", icon: Settings },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const isActive = (p: string) => pathname === p || pathname?.startsWith(`${p}/`)
  const showBack = pathname !== "/admin/dashboard"

  const handleSignOut = async () => { await signOut({ redirect: false }); router.push("/admin/login") }
  const handleBack = () => {
    if (pathname?.includes("/new") || /\/[0-9a-f]{8,}/.test(pathname || "")) router.push(pathname!.split("/").slice(0, -1).join("/"))
    else router.push("/admin/dashboard")
  }

  const navItem = (item: { href: string; label: string; icon: any }) => {
    const Icon = item.icon
    const active = isActive(item.href)
    return (
      <Link key={item.href} href={item.href}
        style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 10px", borderRadius: 8, fontSize: 13,
          textDecoration: "none", fontFamily: MONO,
          background: active ? "#4BE3C1" : "transparent", color: active ? "#0B0D10" : "#C9D6D3" }}>
        <Icon className="h-4 w-4" style={{ opacity: active ? 1 : 0.7 }} />
        <span>{item.label}</span>
      </Link>
    )
  }

  return (
    <div style={{ ...XRAY_VARS, minHeight: "100vh", display: "flex", flexWrap: "wrap", background: "#0B0D10", color: "#E6EEEC", fontFamily: "var(--font-inter), Inter, sans-serif" }}>
      <nav aria-label="Admin" style={{ flex: "1 1 240px", maxWidth: "100%", boxSizing: "border-box", borderRight: "1px solid #1E2830", padding: "22px 16px", display: "flex", flexDirection: "column", gap: 4 }}>
        <Link href="/admin/dashboard" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, padding: "0 10px 20px" }}>
          <span style={{ fontFamily: "var(--font-display), 'Bricolage Grotesque', sans-serif", fontWeight: 700, fontSize: 17, color: "#E6EEEC" }}>Ali Hamza Rao</span>
          <span style={{ color: "#4BE3C1", fontFamily: MONO, fontSize: 13 }}>/ source</span>
        </Link>
        {navItem({ href: "/admin/dashboard", label: "dashboard", icon: LayoutDashboard })}
        <div style={{ fontFamily: MONO, fontSize: 11, color: "#8FA3A0", padding: "16px 10px 6px" }}>COLLECTIONS</div>
        {COLLECTIONS.map(navItem)}
        <div style={{ fontFamily: MONO, fontSize: 11, color: "#8FA3A0", padding: "16px 10px 6px" }}>SITE</div>
        {SITE.map(navItem)}
        <a href="/" target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px", marginTop: 8, borderRadius: 8, fontFamily: MONO, fontSize: 13, color: "#8FA3A0", textDecoration: "none" }}>
          <ExternalLink className="h-4 w-4" /> view site
        </a>
        <button type="button" onClick={handleSignOut} style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 8, padding: "10px", borderRadius: 8, border: "1px solid #23303A", background: "transparent", color: "#C9D6D3", fontFamily: MONO, fontSize: 13, cursor: "pointer" }}>
          <LogOut className="h-4 w-4" /> sign out
        </button>
      </nav>

      <div style={{ flex: "999 1 640px", minWidth: 0, display: "flex", flexDirection: "column", backgroundImage: GRID }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, height: 60, padding: "0 28px", borderBottom: "1px solid #1E2830" }}>
          {showBack && (
            <button type="button" onClick={handleBack} style={{ display: "inline-flex", alignItems: "center", gap: 6, height: 38, padding: "0 14px", borderRadius: 999, border: "1px solid #23303A", background: "transparent", color: "#C9D6D3", fontFamily: MONO, fontSize: 12, cursor: "pointer" }}>
              <ArrowLeft className="h-4 w-4" /> back
            </button>
          )}
          <span style={{ fontFamily: MONO, fontSize: 12, color: "#8FA3A0", marginLeft: showBack ? 0 : 4 }}>admin · the inside of the lens</span>
        </div>
        <main className="xray-admin" style={{ padding: 28, width: "100%", boxSizing: "border-box" }}>{children}</main>
      </div>
    </div>
  )
}
