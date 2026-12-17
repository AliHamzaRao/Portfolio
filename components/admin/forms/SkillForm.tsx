"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Check, ChevronsUpDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { FieldTable, Field } from "@/components/admin/form-kit"

interface SkillFormProps {
  initialData?: any
  onSubmit: (data: any) => Promise<void>
}
interface DevIcon { name: string; versions: { svg: string[] } }

export function SkillForm({ initialData, onSubmit }: SkillFormProps) {
  const [open, setOpen] = useState(false)
  const [skills, setSkills] = useState<DevIcon[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [formData, setFormData] = useState({
    name: initialData?.name || "",
    icon: initialData?.icon || "",
    category: initialData?.category || "Frontend",
    order: initialData?.order || 0,
  })
  const set = (k: string, v: any) => setFormData((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    fetch("https://cdn.jsdelivr.net/gh/devicons/devicon@latest/devicon.json").then((r) => r.json()).then(setSkills).catch(() => {})
  }, [])

  const handleSkillSelect = (skillName: string) => {
    const skill = skills.find((s) => s.name.toLowerCase() === skillName.toLowerCase())
    if (skill) {
      const v = skill.versions.svg[0]
      setFormData((f) => ({ ...f, name: skillName, icon: `https://cdn.jsdelivr.net/gh/devicons/devicon/icons/${skill.name}/${skill.name}-${v}.svg` }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try { await onSubmit(formData) } catch (err) { console.error(err) }
    setSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <FieldTable>
        <Field name="icon source" type="devicon picker" renders="the chip icon">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" role="combobox" aria-expanded={open} className="w-full justify-between">
                {formData.name || "Select skill..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
              <Command>
                <CommandInput placeholder="Search skills..." />
                <CommandList>
                  <CommandEmpty>No skill found.</CommandEmpty>
                  <CommandGroup className="max-h-60 overflow-auto">
                    {skills.map((skill) => (
                      <CommandItem key={skill.name} onSelect={() => { handleSkillSelect(skill.name); setOpen(false) }}>
                        <Check className={cn("mr-2 h-4 w-4", formData.name === skill.name ? "opacity-100" : "opacity-0")} />
                        {skill.name}
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </Field>
        <Field name="name" type="string · required" renders="the chip label">
          <input className="xray-input" value={formData.name} onChange={(e) => set("name", e.target.value)} placeholder="Or type a custom name" required />
        </Field>
        <Field name="icon" type="url" renders="the chip icon (override)">
          <input className="xray-input" value={formData.icon} onChange={(e) => set("icon", e.target.value)} placeholder="Custom icon URL" />
          {formData.icon ? <span style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 4 }}><span className="xray-meta">preview</span><img src={formData.icon} alt="" style={{ height: 18, width: 18 }} /></span> : null}
        </Field>
        <Field name="category" type="enum" renders="which group it sits under">
          <select className="xray-select" value={formData.category} onChange={(e) => set("category", e.target.value)}>
            {["Frontend", "Backend", "Database", "DevOps", "Mobile", "Tools", "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </Field>
        <Field name="order" type="number" renders="sort within the group">
          <input className="xray-input" type="number" value={formData.order} onChange={(e) => set("order", Number.parseInt(e.target.value) || 0)} required />
        </Field>
      </FieldTable>
      <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 18 }}>
        <button type="submit" className="xray-save" disabled={submitting}>{submitting ? "writing…" : "Save skill"}</button>
      </div>
    </form>
  )
}
