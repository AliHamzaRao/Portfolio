"use client"

import type React from "react"

import { SessionProvider } from "next-auth/react"
import { ProfileProvider } from "@/contexts/ProfileContext"
import { ThemeProvider } from "@/components/providers/ThemeProvider"

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ProfileProvider>
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark" disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </ProfileProvider>
    </SessionProvider>
  )
}
