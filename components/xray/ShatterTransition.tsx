"use client"

import type React from "react"
import { createContext, useContext, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import * as htmlToImage from "html-to-image"

type Ctx = { go: (href: string, x: number, y: number) => void }
const ShatterCtx = createContext<Ctx>({ go: () => {} })
export const useShatter = () => useContext(ShatterCtx)

type Active = { href: string; x: number; y: number } | null

export function ShatterProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [active, setActive] = useState<Active>(null)

  const go = useCallback((href: string, x: number, y: number) => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      router.push(href); return
    }
    setActive({ href, x, y })
  }, [router])

  return (
    <ShatterCtx.Provider value={{ go }}>
      {children}
      {active && <Overlay x={active.x} y={active.y} onDone={() => router.push(active.href)} />}
    </ShatterCtx.Provider>
  )
}

type Shard = { clip: string; tx: number; ty: number; rot: number; rx: number; delay: number }
type Crack = { d: string; w: number; mint: boolean }

function build(ox: number, oy: number) {
  const W = window.innerWidth, H = window.innerHeight
  const maxR = Math.hypot(Math.max(ox, W - ox), Math.max(oy, H - oy)) * 1.2
  const rnd = (a: number, b: number) => a + Math.random() * (b - a)
  const pt = (r: number, a: number): [number, number] => [ox + r * Math.cos(a), oy + r * Math.sin(a)]
  const pct = (p: [number, number]) => `${((p[0] / W) * 100).toFixed(2)}% ${((p[1] / H) * 100).toFixed(2)}%`

  const S = 13
  const gaps: number[] = []; let gsum = 0
  for (let i = 0; i < S; i++) { const g = rnd(0.45, 1.6); gaps.push(g); gsum += g }
  const ang: number[] = []; let acc = Math.random() * Math.PI * 2
  for (let i = 0; i < S; i++) { ang.push(acc); acc += (gaps[i] / gsum) * Math.PI * 2 }

  const ringF = [0, 0.14, 0.34, 0.62, 1.15]
  const K = ringF.length - 1
  const V: [number, number][][] = []
  for (let k = 0; k <= K; k++) {
    const row: [number, number][] = []
    for (let s = 0; s < S; s++) {
      if (k === 0) { row.push([ox, oy]); continue }
      const jitter = k === K ? rnd(0.95, 1.25) : rnd(0.72, 1.3)
      row.push(pt(ringF[k] * maxR * jitter, ang[s]))
    }
    V.push(row)
  }

  const shards: Shard[] = []
  for (let k = 0; k < K; k++) {
    for (let s = 0; s < S; s++) {
      const s2 = (s + 1) % S
      const P: [number, number][] = k === 0 ? [[ox, oy], V[k + 1][s], V[k + 1][s2]] : [V[k][s], V[k + 1][s], V[k + 1][s2], V[k][s2]]
      const cx = P.reduce((a, p) => a + p[0], 0) / P.length
      const cy = P.reduce((a, p) => a + p[1], 0) / P.length
      const a = Math.atan2(cy - oy, cx - ox)
      const scatter = 20 + k * 26 + rnd(0, 50)
      const fall = 140 + k * 120 + rnd(0, 260) + (cy / H) * 200   // gravity: lower + outer pieces fall further
      shards.push({ clip: `polygon(${P.map(pct).join(",")})`, tx: Math.cos(a) * scatter, ty: Math.sin(a) * scatter * 0.5 + fall, rot: rnd(-70, 70), rx: rnd(-50, 50), delay: Math.round(Math.hypot(cx - ox, cy - oy) / maxR * 120) + Math.round(rnd(0, 30)) })
    }
  }

  const cracks: Crack[] = []
  for (let s = 0; s < S; s++) {
    const pts = [[ox, oy], V[1][s], V[2][s], V[3][s], V[4][s]] as [number, number][]
    cracks.push({ d: "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L"), w: rnd(1.1, 1.7), mint: s % 6 === 2 })
  }
  for (let k = 1; k < K; k++) {
    const pts = V[k].concat([V[k][0]])
    cracks.push({ d: "M" + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L"), w: 0.7, mint: false })
  }
  for (let s = 0; s < S; s += 2) {
    const k = Math.random() < 0.5 ? 2 : 3
    const base = V[k][s]; const a = ang[s] + rnd(-0.6, 0.6); const len = rnd(50, 150)
    const tip: [number, number] = [base[0] + Math.cos(a) * len, base[1] + Math.sin(a) * len]
    const midA = ang[s] + rnd(-0.3, 0.3)
    const mid: [number, number] = [base[0] + Math.cos(midA) * len * 0.5, base[1] + Math.sin(midA) * len * 0.5]
    cracks.push({ d: `M${base[0].toFixed(1)} ${base[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${tip[0].toFixed(1)} ${tip[1].toFixed(1)}`, w: 0.6, mint: false })
  }
  return { W, H, shards, cracks }
}

function Overlay({ x, y, onDone }: { x: number; y: number; onDone: () => void }) {
  const geo = useMemo(() => build(x, y), [x, y])
  const [cracked, setCracked] = useState(false)
  const [broken, setBroken] = useState(false)
  const [snap, setSnap] = useState<string | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true
    requestAnimationFrame(() => setCracked(true))
    const t0 = performance.now()
    const capture = htmlToImage.toCanvas(document.body, {
      pixelRatio: 0.85,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: getComputedStyle(document.body).backgroundColor || "#ffffff",
      style: { transform: `translate(${-window.scrollX}px, ${-window.scrollY}px)`, transformOrigin: "top left" },
      filter: (node: any) => !(node?.dataset && node.dataset.shatter === "1"),
    }).then((canvas) => canvas.toDataURL("image/jpeg", 0.82)).catch(() => null)

    const timeout = new Promise<null>((res) => setTimeout(() => res(null), 650))
    Promise.race([capture, timeout]).then((url) => {
      if (url) setSnap(url)
      const wait = Math.max(0, 150 - (performance.now() - t0))
      setTimeout(() => setBroken(true), wait)
      setTimeout(onDone, wait + 640)
    })
  }, [onDone])

  const { W, H, shards, cracks } = geo
  const textured = !!snap
  return (
    <div ref={rootRef} data-shatter="1" aria-hidden style={{ position: "fixed", inset: 0, zIndex: 9999, perspective: 1200, pointerEvents: "auto" }}>
      <div style={{ position: "fixed", inset: 0, background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,255,255,.6), transparent 36%)`, opacity: cracked && !broken ? 1 : 0, transition: "opacity .2s ease", pointerEvents: "none" }} />
      {shards.map((s, i) => (
        <div key={i} style={{
          position: "fixed", inset: 0, clipPath: s.clip, WebkitClipPath: s.clip,
          backgroundImage: textured ? `url(${snap})` : "linear-gradient(135deg, rgba(255,255,255,.16), rgba(90,110,120,.09))",
          backgroundSize: textured ? "100% 100%" : undefined,
          backgroundRepeat: "no-repeat",
          boxShadow: broken ? "inset 0 1px 0 rgba(255,255,255,.45), inset 0 0 0 1px rgba(255,255,255,.12), 0 10px 22px rgba(0,0,0,.28)" : "inset 0 0 0 1px rgba(255,255,255,.14)",
          transformOrigin: `${x}px ${y}px`,
          transform: broken ? `translate3d(${s.tx}px, ${s.ty}px, -60px) rotate(${s.rot}deg) rotateX(${s.rx}deg)` : "none",
          opacity: broken ? 0 : 1,
          transition: `transform .64s cubic-bezier(.4,.05,.6,.5) ${s.delay}ms, opacity .64s ease ${s.delay + 120}ms, box-shadow .2s ease`,
          willChange: "transform, opacity",
          backfaceVisibility: "hidden",
        }} />
      ))}
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "fixed", inset: 0, opacity: broken ? 0 : cracked ? 1 : 0, transition: `opacity ${broken ? ".2s" : ".12s"} ease`, pointerEvents: "none" }}>
        {cracks.map((c, i) => <path key={`d${i}`} d={c.d} stroke="rgba(8,11,14,.5)" strokeWidth={c.w + 1.6} fill="none" strokeLinecap="round" />)}
        {cracks.map((c, i) => <path key={`l${i}`} d={c.d} stroke={c.mint ? "#4BE3C1" : "rgba(255,255,255,.95)"} strokeWidth={c.w} fill="none" strokeLinecap="round" />)}
      </svg>
    </div>
  )
}
