"use client"

import { useEffect, useMemo, useState } from "react"

type Shard = { clip: string; tx: number; ty: number; rot: number; delay: number }

function makeShards(): Shard[] {
  if (typeof window === "undefined") return []
  const W = window.innerWidth, H = window.innerHeight
  const cx = W * 0.5, cy = H * 0.4
  const maxR = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)) * 1.18
  const ringF = [0, 0.16, 0.4, 0.68, 1]
  const rings = ringF.map((f) => f * maxR)
  const S = 16
  const out: Shard[] = []
  const pct = (x: number, y: number) => `${((x / W) * 100).toFixed(2)}% ${((y / H) * 100).toFixed(2)}%`
  const jit = () => (Math.random() * 2 - 1) * (Math.PI / S) * 0.35
  const aj = Array.from({ length: S + 1 }, (_, i) => (i / S) * Math.PI * 2 + jit())
  for (let k = 0; k < rings.length - 1; k++) {
    for (let s = 0; s < S; s++) {
      const a0 = aj[s], a1 = aj[s + 1], r0 = rings[k], r1 = rings[k + 1]
      const P: [number, number][] = k === 0
        ? [[cx, cy], [cx + r1 * Math.cos(a0), cy + r1 * Math.sin(a0)], [cx + r1 * Math.cos(a1), cy + r1 * Math.sin(a1)]]
        : [[cx + r0 * Math.cos(a0), cy + r0 * Math.sin(a0)], [cx + r1 * Math.cos(a0), cy + r1 * Math.sin(a0)], [cx + r1 * Math.cos(a1), cy + r1 * Math.sin(a1)], [cx + r0 * Math.cos(a1), cy + r0 * Math.sin(a1)]]
      const clip = `polygon(${P.map(([x, y]) => pct(x, y)).join(",")})`
      const mid = (a0 + a1) / 2
      const dist = 70 + Math.random() * 190 + k * 20
      out.push({
        clip,
        tx: Math.cos(mid) * dist,
        ty: Math.sin(mid) * dist - 30,
        rot: (Math.random() * 2 - 1) * 42,
        delay: k * 55 + Math.random() * 40,
      })
    }
  }
  return out
}

/** dir "enter": glass covers then shatters away (reveal). dir "exit": shards fly in and reassemble, then onDone. */
export default function GlassShatter({ dir, onDone }: { dir: "enter" | "exit"; onDone: () => void }) {
  const shards = useMemo(makeShards, [])
  const [mounted, setMounted] = useState(false)
  const [covered, setCovered] = useState(dir === "enter")

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!mounted) return
    const r = requestAnimationFrame(() => requestAnimationFrame(() => setCovered(dir === "exit")))
    const t = setTimeout(onDone, 1150)
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [mounted, dir, onDone])

  if (!mounted) return null

  return (
    <div aria-hidden style={{ position: "fixed", inset: 0, zIndex: 9999, pointerEvents: covered ? "auto" : "none" }}>
      {shards.map((sh, i) => (
        <div
          key={i}
          style={{
            position: "fixed", inset: 0,
            clipPath: sh.clip, WebkitClipPath: sh.clip,
            background: "linear-gradient(135deg, rgba(200,222,216,.14), rgba(11,13,16,.66))",
            backdropFilter: "blur(5px) saturate(1.1)", WebkitBackdropFilter: "blur(5px) saturate(1.1)",
            boxShadow: "inset 0 0 0 1px rgba(255,255,255,.07), inset 0 0 40px rgba(75,227,193,.06)",
            transition: `transform .72s cubic-bezier(.2,.75,.2,1) ${sh.delay}ms, opacity .72s ease ${sh.delay}ms`,
            transform: covered ? "none" : `translate(${sh.tx}px, ${sh.ty}px) rotate(${sh.rot}deg) scale(.9)`,
            opacity: covered ? 1 : 0,
            willChange: "transform, opacity",
          }}
        />
      ))}
    </div>
  )
}
