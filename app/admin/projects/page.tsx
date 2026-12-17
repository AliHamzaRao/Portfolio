"use client"

import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead, RenderTag } from "@/components/admin/xray-kit"
import {
  GripVertical, Pencil, Trash2, Plus, ExternalLink, Loader2, Image as ImageIcon,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useRef, useState } from "react"

type Project = {
  _id: string; title: string; tagline?: string; role?: string
  kind?: "team" | "own" | "healthcare" | "archive"
  technologies?: string[]; images?: string[]; liveUrl?: string
  visible?: boolean; order?: number
}

const KIND: Record<string, { label: string; dot: string }> = {
  team: { label: "TEAM", dot: "#4BE3C1" },
  own: { label: "OWN", dot: "#FF3D7F" },
  healthcare: { label: "HEALTH", dot: "#7FD6FF" },
  archive: { label: "ARCHIVE", dot: "#8A8A83" },
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [savingOrder, setSavingOrder] = useState(false)
  const dragIndex = useRef<number | null>(null)
  const [dragOver, setDragOver] = useState<number | null>(null)
  const router = useRouter()

  useEffect(() => { fetchProjects() }, [])
  const fetchProjects = async () => {
    try {
      const data = await (await fetch("/api/projects")).json()
      if (data.success) setProjects([...data.data].sort((a: Project, b: Project) => (a.order ?? 0) - (b.order ?? 0)))
    } finally { setIsLoading(false) }
  }

  const counts = useMemo(() => {
    const shown = projects.filter((p) => p.visible !== false).length
    return { shown, hidden: projects.length - shown, total: projects.length }
  }, [projects])

  const patch = (id: string, body: Record<string, unknown>) =>
    fetch(`/api/projects/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })

  const toggleVisible = async (p: Project) => {
    const v = !(p.visible !== false)
    setProjects((ps) => ps.map((x) => (x._id === p._id ? { ...x, visible: v } : x)))
    await patch(p._id, { visible: v })
  }

  const onDrop = async () => {
    const from = dragIndex.current
    dragIndex.current = null
    setDragOver(null)
    if (from == null) return
    setSavingOrder(true)
    const changed = projects.map((p, i) => ({ p, i })).filter(({ p, i }) => p.order !== i)
    await Promise.all(changed.map(({ p, i }) => patch(p._id, { order: i })))
    setProjects((ps) => ps.map((p, i) => ({ ...p, order: i })))
    setSavingOrder(false)
  }

  const onDragOver = (i: number) => {
    const from = dragIndex.current
    if (from == null || from === i) return
    setProjects((ps) => {
      const next = [...ps]
      const [moved] = next.splice(from, 1)
      next.splice(i, 0, moved)
      return next
    })
    dragIndex.current = i
    setDragOver(i)
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project permanently? Projects you want off the site can just be hidden instead.")) return
    await fetch(`/api/projects/${id}`, { method: "DELETE" })
    setProjects((ps) => ps.filter((p) => p._id !== id))
  }

  if (isLoading) return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>

  let shownRank = 0
  return (
    <AdminLayout>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <Masthead
          collection="collection / projects"
          meta={`${counts.total} records · ${counts.shown} live · ${counts.hidden} hidden`}
          title="Projects"
          actions={
            <>
              {savingOrder && <span className="xray-meta" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Loader2 className="h-3 w-3 animate-spin" /> writing order…</span>}
              <button className="xray-cta" onClick={() => router.push("/admin/projects/new")}><Plus className="h-4 w-4" /> New project</button>
            </>
          }
        />
        <div className="xray-sectlabel" style={{ marginBottom: 10 }}>drag to reorder · top row renders first in <span style={{ color: "#4BE3C1" }}>/ · case files</span></div>

        <div className="xray-panel">
          {projects.map((p, i) => {
            const k = KIND[p.kind || "own"]
            const shot = p.images?.find((s) => s && !s.includes("placeholder.svg"))
            const hidden = p.visible === false
            if (!hidden) shownRank += 1
            return (
              <div
                key={p._id}
                draggable
                onDragStart={() => { dragIndex.current = i }}
                onDragOver={(e) => { e.preventDefault(); onDragOver(i) }}
                onDragEnd={onDrop}
                onDrop={onDrop}
                className={["xray-row", dragOver === i ? "drag-over" : "", hidden ? "is-hidden" : ""].join(" ")}
              >
                <GripVertical className="h-5 w-5 xray-grip" aria-label="Drag to reorder" />
                <span className="xray-idx">{String(i + 1).padStart(2, "0")}</span>
                <div className="xray-thumb">
                  {shot ? <img src={shot} alt="" /> : <ImageIcon className="h-4 w-4" style={{ color: "#55656b" }} />}
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span className="xray-title" style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</span>
                    <span className="xray-chip"><span className="xray-dot" style={{ background: k.dot }} />{k.label}</span>
                    {p.liveUrl && <a href={p.liveUrl} target="_blank" rel="noreferrer" style={{ color: "#55656b", flex: "none" }} aria-label="Open live site"><ExternalLink className="h-3.5 w-3.5" /></a>}
                  </div>
                  <div className="xray-meta" style={{ marginTop: 3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.tagline || p.role || "—"}</div>
                </div>
                <RenderTag muted={hidden}>{hidden ? "not rendered" : `card #${shownRank}`}</RenderTag>
                <button className={`xray-toggle ${hidden ? "off" : "on"}`} onClick={() => toggleVisible(p)} title={hidden ? "Hidden from the site" : "Shown on the site"}>
                  {hidden ? "HIDDEN" : "SHOWN"}
                </button>
                <button className="xray-iconbtn" onClick={() => router.push(`/admin/projects/${p._id}`)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button className="xray-iconbtn danger" onClick={() => handleDelete(p._id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            )
          })}
        </div>
      </div>
    </AdminLayout>
  )
}
