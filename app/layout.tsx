import type React from "react"
import "./globals.css"
import type { Metadata } from "next"
import Providers from "@/components/providers/Providers"
import { Toaster } from "@/components/ui/toaster"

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@100..900&family=Bricolage+Grotesque:opsz,wght@12..96,200..800&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@200..800&display=swap"
        />
      </head>
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
