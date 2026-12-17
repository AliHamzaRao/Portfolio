import type React from "react"

export const MINT = "#4BE3C1"
export const PINK = "#FF3D7F"
export const MUTED = "#8FA3A0"

/** Masthead: mono "collection / meta" eyebrow + outlined display title + actions. */
export function Masthead({
  collection, meta, title, actions,
}: {
  collection: string
  meta?: string
  title: string
  actions?: React.ReactNode
}) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 16, marginBottom: 28 }}>
      <div>
        <div className="xray-eyebrow">
          {collection}
          {meta ? <span style={{ color: MUTED }}> / {meta}</span> : null}
        </div>
        <h1 className="xray-h1">{title}</h1>
      </div>
      {actions ? <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>{actions}</div> : null}
    </div>
  )
}

/** The mint "→ renders X" annotation that ties a row to where it surfaces on the public site. */
export function RenderTag({ children, muted }: { children: React.ReactNode; muted?: boolean }) {
  return <span className={`xray-render${muted ? " muted" : ""}`}>→ {children}</span>
}
