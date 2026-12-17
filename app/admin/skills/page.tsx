"use client"

import { useToast } from "@/components/ui/use-toast"
import { Pencil, Plus, Trash2, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import { SkillModal } from "../modals/SkillModal"
import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead } from "@/components/admin/xray-kit"

export default function SkillsPage() {
  const { toast } = useToast()
  const [skills, setSkills] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedSkill, setSelectedSkill] = useState<any>(null)

  useEffect(() => { fetchSkills() }, [])
  const fetchSkills = async () => {
    try {
      const d = await (await fetch("/api/skills")).json()
      if (d.success) setSkills(d.data)
    } finally { setIsLoading(false) }
  }
  const handleOpenModal = (skill: any = null) => { setSelectedSkill(skill); setIsModalOpen(true) }
  const handleCloseModal = () => { setSelectedSkill(null); setIsModalOpen(false) }
  const handleSubmit = async (data: any) => {
    try {
      const url = selectedSkill ? `/api/skills/${selectedSkill?._id}` : "/api/skills"
      const method = selectedSkill ? "PUT" : "POST"
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      if (response.ok) { toast({ title: "Success", description: `Skill ${selectedSkill ? "updated" : "created"} successfully` }); fetchSkills() }
      else throw new Error("Failed to save skill")
    } catch { toast({ title: "Error", description: "Failed to save skill", variant: "destructive" }) }
  }
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this skill?")) return
    const response = await fetch(`/api/skills/${id}`, { method: "DELETE" })
    if (response.ok) { setSkills((s) => s.filter((x: any) => x._id !== id)); toast({ title: "Success", description: "Skill deleted" }) }
  }

  const groups = skills.reduce((acc: Record<string, any[]>, s: any) => {
    const k = s.category || "Other"; (acc[k] ||= []).push(s); return acc
  }, {})

  if (isLoading) return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>

  return (
    <AdminLayout>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Masthead
          collection="collection / skills"
          meta={`${skills.length} skills · ${Object.keys(groups).length} categories`}
          title="Skills"
          actions={<button className="xray-cta" onClick={() => handleOpenModal()}><Plus className="h-4 w-4" /> Add skill</button>}
        />
        <div className="xray-sectlabel" style={{ marginBottom: 18 }}>renders the <span style={{ color: "#4BE3C1" }}>/ · stack</span> chips, grouped by category</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {Object.entries(groups).map(([cat, list]) => (
            <div key={cat}>
              <div className="xray-sectlabel" style={{ marginBottom: 10 }}>{cat} <span style={{ color: "#4BE3C1" }}>· {list.length}</span></div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {list.map((skill: any) => (
                  <div key={skill._id} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid #1E2830", borderRadius: 10, padding: "6px 6px 6px 11px", background: "rgba(255,255,255,.012)" }}>
                    {skill.icon ? <img src={skill.icon} alt="" style={{ height: 16, width: 16 }} onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none" }} /> : null}
                    <span style={{ fontSize: 13, fontWeight: 500 }}>{skill.name}</span>
                    <button className="xray-iconbtn" style={{ height: 26, width: 26 }} onClick={() => handleOpenModal(skill)} aria-label="Edit"><Pencil style={{ height: 13, width: 13 }} /></button>
                    <button className="xray-iconbtn danger" style={{ height: 26, width: 26 }} onClick={() => handleDelete(skill._id)} aria-label="Delete"><Trash2 style={{ height: 13, width: 13 }} /></button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <SkillModal isOpen={isModalOpen} onClose={handleCloseModal} skill={selectedSkill} onSubmit={handleSubmit} />
      </div>
    </AdminLayout>
  )
}
