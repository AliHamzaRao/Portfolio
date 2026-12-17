"use client"

import type React from "react"
import { ImageUpload } from "@/components/ui/image-upload"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, Plus, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { FieldTable, Field, FormHead } from "@/components/admin/form-kit"

interface Project {
  _id?: string; title: string; tagline?: string; description: string; fullDescription?: string
  role?: string; kind?: "team" | "own" | "healthcare" | "archive"
  technologies: string[]; images: string[]; githubUrl?: string; liveUrl?: string
  visible?: boolean; featured?: boolean; order?: number
}

const EMPTY: Project = {
  title: "", tagline: "", description: "", fullDescription: "", role: "", kind: "own",
  technologies: [], images: [], githubUrl: "", liveUrl: "", visible: true, featured: false, order: 0,
}

export function ProjectForm({ projectId }: { projectId?: string }) {
  const [project, setProject] = useState<Project>(EMPTY)
  const [initial, setInitial] = useState<Project>(EMPTY)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [newTechnology, setNewTechnology] = useState("")
  const router = useRouter()
  const { toast } = useToast()

  useEffect(() => {
    if (!projectId) return
    const fetchProject = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/projects/${projectId}`)
        if (!res.ok) throw new Error()
        const json = await res.json()
        const data = { ...EMPTY, ...(json.data ?? json) }
        setProject(data); setInitial(data)
      } catch {
        toast({ title: "Error", description: "Failed to load project data", variant: "destructive" })
      } finally { setLoading(false) }
    }
    fetchProject()
  }, [projectId, toast])

  const set = (name: keyof Project, value: any) => setProject((p) => ({ ...p, [name]: value }))
  const eq = (a: any, b: any) => JSON.stringify(a ?? "") === JSON.stringify(b ?? "")
  const dirty = (k: keyof Project) => !eq((project as any)[k], (initial as any)[k])
  const dirtyCount = useMemo(() => (Object.keys(EMPTY) as (keyof Project)[]).filter(dirty).length, [project, initial])

  const addTech = () => {
    if (newTechnology.trim()) { set("technologies", [...project.technologies, newTechnology.trim()]); setNewTechnology("") }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const url = projectId ? `/api/projects/${projectId}` : "/api/projects"
      const method = projectId ? "PUT" : "POST"
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(project) })
      if (!response.ok) throw new Error()
      toast({ title: "Saved", description: `Project ${projectId ? "updated" : "created"}` })
      router.push("/admin/projects"); router.refresh()
    } catch {
      toast({ title: "Error", description: "Failed to save project", variant: "destructive" })
    } finally { setSubmitting(false) }
  }

  if (loading) return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <FormHead
          collection="collection / projects"
          title={projectId ? "Edit case file" : "New case file"}
          isEdit={!!projectId}
          recordId={projectId}
          endpoint="/api/projects"
          dirtyCount={dirtyCount}
          submitting={submitting}
          onDiscard={() => router.push("/admin/projects")}
        />
        <FieldTable>
          <Field name="title" type="string · required" renders="the card & detail title" dirty={dirty("title")}>
            <input className="xray-input" value={project.title} onChange={(e) => set("title", e.target.value)} required />
          </Field>
          <Field name="tagline" type="string" renders="the one-line card subtitle" dirty={dirty("tagline")}>
            <input className="xray-input" value={project.tagline || ""} onChange={(e) => set("tagline", e.target.value)} placeholder="Team-kit customizer with live 3D/2D preview." />
          </Field>
          <Field name="role" type="string" renders="role in the detail meta" dirty={dirty("role")}>
            <input className="xray-input" value={project.role || ""} onChange={(e) => set("role", e.target.value)} placeholder="Frontend lead" />
          </Field>
          <Field name="kind" type="enum" renders="the group badge & dot" dirty={dirty("kind")}>
            <select className="xray-select" value={project.kind || "own"} onChange={(e) => set("kind", e.target.value)}>
              <option value="team">team</option>
              <option value="own">own / side project</option>
              <option value="healthcare">healthcare</option>
              <option value="archive">archive</option>
            </select>
          </Field>
          <Field name="description" type="text · required" renders="the card description" dirty={dirty("description")}>
            <textarea className="xray-textarea" value={project.description} onChange={(e) => set("description", e.target.value)} rows={4} required />
          </Field>
          <Field name="fullDescription" type="text" renders="the case-study body on the detail page" dirty={dirty("fullDescription")}>
            <textarea className="xray-textarea" value={project.fullDescription || ""} onChange={(e) => set("fullDescription", e.target.value)} rows={5} />
          </Field>
          <Field name="liveUrl" type="url" renders="the Visit live button" dirty={dirty("liveUrl")}>
            <input className="xray-input" value={project.liveUrl || ""} onChange={(e) => set("liveUrl", e.target.value)} placeholder="https://example.com" />
          </Field>
          <Field name="githubUrl" type="url" renders="the GitHub button" dirty={dirty("githubUrl")}>
            <input className="xray-input" value={project.githubUrl || ""} onChange={(e) => set("githubUrl", e.target.value)} placeholder="https://github.com/username/repo" />
          </Field>
          <Field name="technologies" type={`string[] · ${project.technologies.length}`} renders="the tech chips" dirty={dirty("technologies")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: project.technologies.length ? 4 : 0 }}>
              {project.technologies.map((tech, i) => (
                <span key={i} className="xray-chip">{tech}
                  <button type="button" onClick={() => set("technologies", project.technologies.filter((_, j) => j !== i))} style={{ marginLeft: 2, color: "#8FA3A0", display: "inline-flex" }}><X className="h-3 w-3" /></button>
                </span>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="xray-input" value={newTechnology} onChange={(e) => setNewTechnology(e.target.value)} placeholder="Add a technology" onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTech() } }} />
              <button type="button" className="xray-iconbtn" style={{ height: 44, width: 44 }} onClick={addTech}><Plus className="h-4 w-4" /></button>
            </div>
          </Field>
          <Field name="images" type={`blob url[] · ${project.images.length}`} renders="the screenshot gallery" dirty={dirty("images")}>
            <ImageUpload value={project.images} onChange={(urls: string[]) => set("images", urls)} multiple onRemove={(url: string) => set("images", project.images.filter((img) => img !== url))} />
          </Field>
          <Field name="order / flags" type="number · boolean" renders="sort position & site visibility" dirty={dirty("order") || dirty("visible") || dirty("featured")}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 18, alignItems: "center" }}>
              <input className="xray-input" style={{ width: 90 }} type="number" value={project.order ?? 0} onChange={(e) => set("order", Number(e.target.value))} />
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#C9D6D3" }}>
                <input type="checkbox" checked={project.visible !== false} onChange={(e) => set("visible", e.target.checked)} style={{ accentColor: "#4BE3C1", width: 16, height: 16 }} /> show on site
              </label>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: "var(--font-mono)", fontSize: 12, color: "#C9D6D3" }}>
                <input type="checkbox" checked={!!project.featured} onChange={(e) => set("featured", e.target.checked)} style={{ accentColor: "#4BE3C1", width: 16, height: 16 }} /> featured
              </label>
            </div>
          </Field>
        </FieldTable>
      </div>
    </form>
  )
}
