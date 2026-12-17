"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Pencil, Plus, Trash2, Loader2 } from "lucide-react"
import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead, RenderTag } from "@/components/admin/xray-kit"

export default function ExperiencesPage() {
  const [items, setItems] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => { load() }, [])
  const load = async () => {
    try {
      const d = await (await fetch("/api/experiences")).json()
      if (d.success) setItems([...d.data].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))
    } finally { setIsLoading(false) }
  }
  const remove = async (id: string) => {
    if (!confirm("Delete this experience?")) return
    await fetch(`/api/experiences/${id}`, { method: "DELETE" })
    setItems((e) => e.filter((x) => x._id !== id))
  }

  if (isLoading) return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>

  return (
    <AdminLayout>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Masthead
          collection="collection / experiences"
          meta={`${items.length} roles · newest first`}
          title="Experience"
          actions={<button className="xray-cta" onClick={() => router.push("/admin/experiences/new")}><Plus className="h-4 w-4" /> New role</button>}
        />
        <div className="xray-sectlabel" style={{ marginBottom: 10 }}>renders the <span style={{ color: "#4BE3C1" }}>/ · experience table</span></div>
        <div className="xray-panel">
          {items.map((e, i) => (
            <div key={e._id} className="xray-row">
              <span className="xray-idx">{String(i + 1).padStart(2, "0")}</span>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div className="xray-title" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {e.title} <span style={{ color: "#8FA3A0", fontWeight: 400 }}>· {e.company}</span>
                </div>
                <div className="xray-meta" style={{ marginTop: 3 }}>{e.period}{e.location ? ` · ${e.location}` : ""}</div>
              </div>
              <RenderTag>row #{i + 1}</RenderTag>
              <button className="xray-iconbtn" onClick={() => router.push(`/admin/experiences/${e._id}`)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
              <button className="xray-iconbtn danger" onClick={() => remove(e._id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  )
}
