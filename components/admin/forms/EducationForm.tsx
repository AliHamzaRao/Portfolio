"use client"

import type React from "react"
import { useRouter } from "next/navigation"
import { useMemo, useState } from "react"
import { FieldTable, Field, FormHead } from "@/components/admin/form-kit"

interface EducationFormProps {
  initialData?: any
  onSubmit: (data: any) => Promise<void>
}

export function EducationForm({ initialData, onSubmit }: EducationFormProps) {
  const router = useRouter()
  const initial = useMemo(() => ({
    degree: initialData?.degree || "",
    institution: initialData?.institution || "",
    period: initialData?.period || "",
    description: initialData?.description || "",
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
    try { await onSubmit(formData) } catch (err) { console.error(err) }
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ maxWidth: 860, margin: "0 auto" }}>
        <FormHead
          collection="collection / education"
          title={initialData?._id ? "Edit entry" : "New entry"}
          isEdit={!!initialData?._id}
          recordId={initialData?._id}
          endpoint="/api/education"
          dirtyCount={dirtyCount}
          submitting={isSubmitting}
          onDiscard={() => router.push("/admin/education")}
        />
        <FieldTable>
          <Field name="degree" type="string · required" renders="the entry title" dirty={dirty("degree")}>
            <input className="xray-input" value={formData.degree} onChange={(e) => set("degree", e.target.value)} required />
          </Field>
          <Field name="institution" type="string · required" renders="the institution line" dirty={dirty("institution")}>
            <input className="xray-input" value={formData.institution} onChange={(e) => set("institution", e.target.value)} required />
          </Field>
          <Field name="period" type="string" renders="· period in the meta" dirty={dirty("period")}>
            <input className="xray-input" value={formData.period} onChange={(e) => set("period", e.target.value)} placeholder="e.g. 2016 – 2020" />
          </Field>
          <Field name="description" type="text" renders="supporting line" dirty={dirty("description")}>
            <textarea className="xray-textarea" value={formData.description} onChange={(e) => set("description", e.target.value)} />
          </Field>
          <Field name="order" type="number" renders="sort position (0 = top)" dirty={dirty("order")}>
            <input className="xray-input" type="number" value={formData.order} onChange={(e) => set("order", Number.parseInt(e.target.value) || 0)} />
          </Field>
        </FieldTable>
      </div>
    </form>
  )
}
