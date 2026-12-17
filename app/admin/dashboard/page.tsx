"use client"

import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead } from "@/components/admin/xray-kit"
import {
  User, Briefcase, Code, GraduationCap, Award, MessageSquare, Globe, FileText, Settings, ArrowUpRight, Loader2,
} from "lucide-react"

const SECTIONS = [
  { href: "/admin/profile", label: "profile", note: "hero · eyebrow · portrait · résumé", icon: User, render: "/ · hero" },
  { href: "/admin/projects", label: "projects", note: "case files · order · visibility", icon: Code, render: "/ · work" },
  { href: "/admin/experiences", label: "experiences", note: "the track record", icon: Briefcase, render: "/ · experience" },
  { href: "/admin/education", label: "education", note: "degrees & certifications", icon: GraduationCap, render: "/ · education" },
  { href: "/admin/skills", label: "skills", note: "the technical arsenal", icon: Award, render: "/ · stack" },
  { href: "/admin/testimonials", label: "testimonials", note: "what people say", icon: MessageSquare, render: "/ · voices" },
  { href: "/admin/awards", label: "awards", note: "recognition band", icon: Award, render: "/ · awards" },
  { href: "/admin/socials", label: "social links", note: "where to find you", icon: Globe, render: "/ · contact" },
  { href: "/admin/resume", label: "résumé", note: "the downloadable file", icon: FileText, render: "Download CV" },
  { href: "/admin/settings", label: "theme & settings", note: "presets visitors can pick", icon: Settings, render: "customizer" },
]

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  useEffect(() => { if (status === "unauthenticated") router.push("/admin/login") }, [status, router])

  if (status === "loading") return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>
  if (!session) return null

  return (
    <AdminLayout>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <Masthead collection="admin · the inside of the lens" meta={`${SECTIONS.length} sources`} title="Source" />
        <p className="xray-meta" style={{ margin: "-14px 0 26px", maxWidth: 540, lineHeight: 1.6 }}>
          Every collection below feeds a surface of the public site. Edit here — the live page re-renders from the same data visitors x-ray.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 12 }}>
          {SECTIONS.map((s) => {
            const Icon = s.icon
            return (
              <Link key={s.href} href={s.href} className="xray-dashcard">
                <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ display: "flex", height: 36, width: 36, flex: "none", alignItems: "center", justifyContent: "center", borderRadius: 9, border: "1px solid #1E2830", background: "#0F1318", color: "#4BE3C1" }}><Icon className="h-4 w-4" /></div>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span style={{ fontFamily: "var(--font-display), 'Bricolage Grotesque', sans-serif", fontWeight: 600, fontSize: 15 }}>{s.label}</span>
                      <ArrowUpRight className="h-4 w-4 arrow" style={{ color: "#55656b" }} />
                    </div>
                    <div className="xray-meta" style={{ marginTop: 4 }}>{s.note}</div>
                    <div className="xray-render" style={{ marginTop: 10 }}>→ {s.render}</div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </AdminLayout>
  )
}
