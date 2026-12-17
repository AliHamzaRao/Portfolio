import type React from "react"
import { Masthead } from "@/components/admin/xray-kit"

export function FieldTable({ children }: { children: React.ReactNode }) {
  return <div className="xray-fieldtable">{children}</div>
}

export function Field({
  name, type, renders, dirty, children,
}: {
  name: string; type: string; renders?: string; dirty?: boolean; children: React.ReactNode
}) {
  return (
    <div className={`xray-field${dirty ? " dirty" : ""}`}>
      <div className="xray-fieldkey"><span className="k">{name}</span><span className="t">{type}</span></div>
      <div className="xray-fieldval">
        {children}
        {renders ? <span className="xray-hint">→ renders {renders}</span> : null}
      </div>
    </div>
  )
}

/** Masthead + save bar for a record form. `endpoint` e.g. "/api/experiences". */
export function FormHead({
  collection, title, isEdit, recordId, endpoint, dirtyCount, submitting, onDiscard,
}: {
  collection: string; title: string; isEdit: boolean; recordId?: string
  endpoint: string; dirtyCount: number; submitting?: boolean; onDiscard?: () => void
}) {
  const method = isEdit ? "PUT" : "POST"
  const route = isEdit && recordId ? `${endpoint}/${recordId.slice(-6)}` : endpoint
  return (
    <Masthead
      collection={collection}
      meta={isEdit ? `editing · …${(recordId || "").slice(-6)}` : "new record"}
      title={title}
      actions={
        <>
          {dirtyCount > 0 && <span className="xray-dirtyflag"><span style={{ width: 7, height: 7, borderRadius: 999, background: "#FF3D7F", display: "inline-block" }} />{dirtyCount} unsaved {dirtyCount === 1 ? "field" : "fields"}</span>}
          {onDiscard && <button type="button" className="xray-ghostbtn" onClick={onDiscard}>Discard</button>}
          <button type="submit" className="xray-save" disabled={submitting}>{submitting ? "writing…" : `Save · ${method} ${route}`}</button>
        </>
      }
    />
  )
}
