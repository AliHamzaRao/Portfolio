"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { useToast } from "@/components/ui/use-toast"
import { FieldTable, Field, FormHead } from "@/components/admin/form-kit"

interface ExperienceFormProps {
  initialData?: any
  onSubmit: (data: any) => Promise<void>
}

export function ExperienceForm({ initialData, onSubmit }: ExperienceFormProps) {
  const { toast } = useToast()
  const router = useRouter()
  const initial = useMemo(() => ({
    title: initialData?.title || "",
    company: initialData?.company || "",
    period: initialData?.period || "",
    description: initialData?.description || "",
    location: initialData?.location || "",
    type: initialData?.type || "Full-time",
    order: initialData?.order ?? 0,
  }), [initialData])
  const [formData, setFormData] = useState(initial)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const set = (k: string, v: any) => setFormData((f) => ({ ...f, [k]: v }))
  const dirty = (k: keyof typeof initial) => (formData as any)[k] !== (initial as any)[k]
  const dirtyCount = (Object.keys(initial) as (keyof typeof initial)[]).filter(dirty).length

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try {
      await onSubmit(formData)
      toast({ title: "Saved", description: "Experience saved" })
    } catch {
      toast({ title: "Error", description: "Failed to save experience", variant: "destructive" })
    }
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <FormHead
          collection="collection / experiences"
          title={initialData?._id ? "Edit role" : "New role"}
          isEdit={!!initialData?._id}
          recordId={initialData?._id}
          endpoint="/api/experiences"
          dirtyCount={dirtyCount}
          submitting={isSubmitting}
          onDiscard={() => router.push("/admin/experiences")}
        />
        <FieldTable>
          <Field name="title" type="string · required" renders="the role title" dirty={dirty("title")}>
            <input className="xray-input" value={formData.title} onChange={(e) => set("title", e.target.value)} required />
          </Field>
          <Field name="company" type="string · required" renders="company column" dirty={dirty("company")}>
            <input className="xray-input" value={formData.company} onChange={(e) => set("company", e.target.value)} required />
          </Field>
          <Field name="location" type="string" renders="· location in the meta row" dirty={dirty("location")}>
            <input className="xray-input" value={formData.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. On-site, Lahore" />
          </Field>
          <Field name="type" type="string" renders="employment mode" dirty={dirty("type")}>
            <input className="xray-input" value={formData.type} onChange={(e) => set("type", e.target.value)} placeholder="Full-time · Contract · Freelance" />
          </Field>
          <Field name="period" type="string · required" renders="the mono period" dirty={dirty("period")}>
            <input className="xray-input" value={formData.period} onChange={(e) => set("period", e.target.value)} required placeholder="e.g. Jan 2027 – Present" />
          </Field>
          <Field name="description" type="text · required" renders="the right-hand prose" dirty={dirty("description")}>
            <textarea className="xray-textarea" value={formData.description} onChange={(e) => set("description", e.target.value)} required />
          </Field>
          <Field name="order" type="number" renders="sort position (0 = top)" dirty={dirty("order")}>
            <input className="xray-input" type="number" value={formData.order} onChange={(e) => set("order", Number.parseInt(e.target.value) || 0)} />
          </Field>
        </FieldTable>
      </div>
    </form>
  )
}
