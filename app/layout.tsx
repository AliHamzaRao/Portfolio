import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import { Inter, Manrope, JetBrains_Mono, Bricolage_Grotesque, Fraunces, Inter_Tight } from "next/font/google"
import Providers from "@/components/providers/Providers"
import { Toaster } from "@/components/ui/toaster"

// Architect design system fonts
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})
const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
})
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-display",
  display: "swap",
})
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-fraunces",
  display: "swap",
})
const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-tight",
  display: "swap",
})
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
  display: "swap",
})

export const metadata: Metadata = {
  title: "Ali Hamza Rao — Senior Frontend Lead & UI Architect",
  description:
    "Portfolio of Ali Hamza Rao — architecting scalable, high-performance digital experiences with React, Next.js, and TypeScript.",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable} ${bricolage.variable} ${fraunces.variable} ${interTight.variable}`}
    >
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
