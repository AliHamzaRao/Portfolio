"use client"

import type React from "react"
import { useState } from "react"
import { ImageUpload } from "@/components/ui/image-upload"
import { useToast } from "@/components/ui/use-toast"
import { Star } from "lucide-react"
import { FieldTable, Field } from "@/components/admin/form-kit"

interface TestimonialFormProps {
  initialData?: any
  onSubmit: (data: any) => Promise<void>
  isSubmitting?: boolean
}

export function TestimonialForm({ initialData, onSubmit, isSubmitting = false }: TestimonialFormProps) {
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    position: initialData?.position || "",
    company: initialData?.company || "",
    content: initialData?.content || "",
    image: initialData?.image || "",
    rating: initialData?.rating || 5,
    order: initialData?.order || 0,
  })
  const set = (k: string, v: any) => setFormData((f) => ({ ...f, [k]: v }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try { await onSubmit(formData) }
    catch { toast({ title: "Error", description: "Failed to save testimonial", variant: "destructive" }) }
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldTable>
        <Field name="image" type="blob url" renders="the avatar">
          <ImageUpload value={formData.image ? [formData.image] : []} onChange={(urls) => set("image", urls[0] || "")} onRemove={() => set("image", "")} />
        </Field>
        <Field name="name" type="string · required" renders="the name">
          <input className="xray-input" value={formData.name} onChange={(e) => set("name", e.target.value)} required />
        </Field>
        <Field name="position" type="string · required" renders="· role in the meta">
          <input className="xray-input" value={formData.position} onChange={(e) => set("position", e.target.value)} required />
        </Field>
        <Field name="company" type="string · required" renders="· company in the meta">
          <input className="xray-input" value={formData.company} onChange={(e) => set("company", e.target.value)} required />
        </Field>
        <Field name="content" type="text · required" renders="the quote body">
          <textarea className="xray-textarea" value={formData.content} onChange={(e) => set("content", e.target.value)} rows={5} required />
        </Field>
        <Field name="rating" type="number · 1–5" renders="the star row">
          <div style={{ display: "flex", gap: 4 }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button key={star} type="button" onClick={() => set("rating", star)} style={{ background: "none", border: 0, cursor: "pointer", padding: 2 }}>
                <Star className="h-6 w-6" style={{ color: star <= formData.rating ? "#4BE3C1" : "#23303A", fill: star <= formData.rating ? "#4BE3C1" : "transparent" }} />
              </button>
            ))}
          </div>
        </Field>
        <Field name="order" type="number" renders="sort position">
          <input className="xray-input" type="number" value={formData.order} onChange={(e) => set("order", Number.parseInt(e.target.value) || 0)} />
        </Field>
      </FieldTable>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <button type="submit" className="xray-save" disabled={isSubmitting}>{isSubmitting ? "writing…" : "Save testimonial"}</button>
      </div>
    </form>
  )
}
