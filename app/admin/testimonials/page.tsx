"use client"

import { useEffect, useState, useCallback } from "react"
import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead, RenderTag } from "@/components/admin/xray-kit"
import { Pencil, Plus, Trash2, Star, Loader2 } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TestimonialForm } from "@/components/admin/forms/TestimonialForm"
import Image from "next/image"

interface Testimonial {
  name: string; position: string; company: string; content: string
  image: string; rating: number; order: number; _id: string
}

export default function TestimonialsPage() {
  const { toast } = useToast()
  const [testimonials, setTestimonials] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedTestimonial, setSelectedTestimonial] = useState<Testimonial | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fetchTestimonials = useCallback(async () => {
    try {
      const data = await (await fetch("/api/testimonials")).json()
      if (data.success) setTestimonials(data.data)
    } finally { setIsLoading(false) }
  }, [])
  useEffect(() => { fetchTestimonials() }, [fetchTestimonials])

  const handleOpenModal = (t: any = null) => { setSelectedTestimonial(t); setIsModalOpen(true) }
  const handleCloseModal = () => { setSelectedTestimonial(null); setIsModalOpen(false) }
  const handleSubmit = async (data: any) => {
    setIsSubmitting(true)
    try {
      const url = selectedTestimonial ? `/api/testimonials/${selectedTestimonial?._id}` : "/api/testimonials"
      const method = selectedTestimonial ? "PUT" : "POST"
      const response = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      if (!response.ok) throw new Error("Failed to save testimonial")
      toast({ title: "Success", description: `Testimonial ${selectedTestimonial ? "updated" : "created"} successfully` })
      fetchTestimonials(); handleCloseModal()
    } catch { toast({ title: "Error", description: "Failed to save testimonial", variant: "destructive" }) }
    finally { setIsSubmitting(false) }
  }
  const handleDelete = async (id: string) => {
    if (!confirm("Delete this testimonial?")) return
    const response = await fetch(`/api/testimonials/${id}`, { method: "DELETE" })
    if (response.ok) { setTestimonials((t) => t.filter((x: any) => x._id !== id)); toast({ title: "Success", description: "Testimonial deleted" }) }
  }

  if (isLoading) return <AdminLayout><div className="flex h-64 items-center justify-center text-muted-foreground"><Loader2 className="h-6 w-6 animate-spin" /></div></AdminLayout>

  return (
    <AdminLayout>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Masthead
          collection="collection / testimonials"
          meta={`${testimonials.length} ${testimonials.length === 1 ? "voice" : "voices"}`}
          title="Testimonials"
          actions={<button className="xray-cta" onClick={() => handleOpenModal()}><Plus className="h-4 w-4" /> Add testimonial</button>}
        />
        <div className="xray-sectlabel" style={{ marginBottom: 10 }}>renders the <span style={{ color: "#4BE3C1" }}>/ · what people say</span> wall</div>

        {testimonials.length === 0 ? (
          <div className="xray-emptybox">
            <p className="xray-meta" style={{ margin: "0 0 14px" }}>no testimonials on record — import your LinkedIn recommendations or add one by hand.</p>
            <button className="xray-cta" style={{ margin: "0 auto" }} onClick={() => handleOpenModal()}><Plus className="h-4 w-4" /> Add your first</button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {testimonials.map((t: any, i: number) => (
              <div key={t._id} className="xray-panel" style={{ padding: 18 }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 14 }}>
                  <div style={{ display: "flex", minWidth: 0, alignItems: "center", gap: 12 }}>
                    {t.image ? (
                      <div style={{ position: "relative", height: 44, width: 44, flex: "none", overflow: "hidden", borderRadius: 999, border: "1px solid #1E2830" }}>
                        <Image src={t.image || "/placeholder.svg"} alt={t.name} fill className="object-cover" />
                      </div>
                    ) : (
                      <div style={{ display: "flex", height: 44, width: 44, flex: "none", alignItems: "center", justifyContent: "center", borderRadius: 999, border: "1px solid #1E2830", background: "#0F1318", fontFamily: "var(--font-mono)", color: "#8FA3A0" }}>{(t.name || "?").slice(0, 1)}</div>
                    )}
                    <div style={{ minWidth: 0 }}>
                      <div className="xray-title">{t.name}</div>
                      <div className="xray-meta" style={{ marginTop: 2 }}>{t.position}{t.company ? ` · ${t.company}` : ""}</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", flex: "none", alignItems: "center", gap: 10 }}>
                    <RenderTag>quote #{i + 1}</RenderTag>
                    <button className="xray-iconbtn" onClick={() => handleOpenModal(t)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                    <button className="xray-iconbtn danger" onClick={() => handleDelete(t._id)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div style={{ display: "flex", margin: "12px 0 6px" }}>
                  {Array.from({ length: 5 }).map((_, s) => (
                    <Star key={s} className="h-3.5 w-3.5" style={{ color: s < (t.rating || 0) ? "#4BE3C1" : "#23303A", fill: s < (t.rating || 0) ? "#4BE3C1" : "transparent" }} />
                  ))}
                </div>
                <p style={{ margin: 0, fontSize: 14, lineHeight: 1.6, color: "#A9B6B3" }}>&ldquo;{t.content}&rdquo;</p>
              </div>
            ))}
          </div>
        )}

        <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
          <DialogContent className="xray-admin max-w-3xl max-h-[90vh] overflow-y-auto" style={{ background: "#0B0D10", color: "#E6EEEC", border: "1px solid #1E2830" }}>
            <DialogHeader>
              <DialogTitle style={{ fontFamily: "var(--font-display), 'Bricolage Grotesque', sans-serif" }}>{selectedTestimonial ? "Edit testimonial" : "New testimonial"}</DialogTitle>
            </DialogHeader>
            <TestimonialForm initialData={selectedTestimonial} onSubmit={handleSubmit} isSubmitting={isSubmitting} />
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  )
}
