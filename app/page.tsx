import XrayThemeProvider from "@/components/xray/ThemeProvider"
import { ShatterProvider } from "@/components/xray/ShatterTransition"
import ThemeCustomizer from "@/components/xray/ThemeCustomizer"
import XrayHero from "@/components/xray/XrayHero"
import XrayExperience from "@/components/xray/XrayExperience"
import XrayProjects from "@/components/xray/XrayProjects"
import XrayContact from "@/components/xray/XrayContact"

export const metadata = {
  title: "Ali Hamza Rao — Senior Frontend Engineer & Frontend Lead",
  description:
    "I build the part users actually touch. Frontend lead across SaaS, enterprise and healthcare — Vue, Nuxt, React, Angular.",
}

export default function Home() {
  return (
    <XrayThemeProvider>
      <ShatterProvider>
        <main>
          <XrayHero />
          <XrayExperience />
          <XrayProjects />
          <XrayContact />
        </main>
        <ThemeCustomizer />
      </ShatterProvider>
    </XrayThemeProvider>
  )
}
