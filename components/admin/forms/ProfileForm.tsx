"use client"

import type React from "react"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { ImageUpload } from "@/components/ui/image-upload"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { ProfileImage } from "@/components/ui/profile-image"
import { useToast } from "@/components/ui/use-toast"
import { fetchSocialPlatforms, type SocialPlatform } from "@/lib/social-platform"
import { X, Plus } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { FieldTable, Field, FormHead } from "@/components/admin/form-kit"

interface SocialLink { platform: string; url: string; icon: string }
interface ProfileFormProps { initialData?: any; onSubmit: (data: any) => Promise<void> }

export function ProfileForm({ initialData, onSubmit }: ProfileFormProps) {
  const { toast } = useToast()
  const router = useRouter()
  const initial = useMemo(() => ({
    name: initialData?.name || "",
    title: initialData?.title || "",
    headline: initialData?.headline || "",
    description: initialData?.description || "",
    aboutMe: initialData?.aboutMe || "",
    email: initialData?.email || "",
    phone: initialData?.phone || "",
    location: initialData?.location || "",
    image: initialData?.image || "",
    availabilityStatus: initialData?.availabilityStatus || "",
    metrics: Array.isArray(initialData?.metrics) ? initialData.metrics : [],
    socialLinks: Array.isArray(initialData?.socialLinks) ? initialData.socialLinks : [],
  }), [initialData])
  const [formData, setFormData] = useState(initial)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [newMetric, setNewMetric] = useState({ value: "", label: "" })
  const [newSocialLink, setNewSocialLink] = useState<SocialLink>({ platform: "", url: "", icon: "" })
  const [platforms, setPlatforms] = useState<SocialPlatform[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [openPlatformSelect, setOpenPlatformSelect] = useState(false)

  const set = (k: string, v: any) => setFormData((f) => ({ ...f, [k]: v }))
  const eq = (a: any, b: any) => JSON.stringify(a ?? "") === JSON.stringify(b ?? "")
  const dirty = (k: keyof typeof initial) => !eq((formData as any)[k], (initial as any)[k])
  const dirtyCount = useMemo(() => (Object.keys(initial) as (keyof typeof initial)[]).filter(dirty).length, [formData, initial])

  useEffect(() => {
    if (!searchQuery) return
    const t = setTimeout(() => { fetchSocialPlatforms(searchQuery).then(setPlatforms) }, 300)
    return () => clearTimeout(t)
  }, [searchQuery])

  const addMetric = () => {
    if (newMetric.value && newMetric.label) { set("metrics", [...formData.metrics, { ...newMetric }]); setNewMetric({ value: "", label: "" }) }
  }
  const addSocialLink = () => {
    if (newSocialLink.platform && newSocialLink.url) { set("socialLinks", [...formData.socialLinks, { ...newSocialLink }]); setNewSocialLink({ platform: "", url: "", icon: "" }) }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    try { await onSubmit(formData); toast({ title: "Saved", description: "Profile updated" }) }
    catch { toast({ title: "Error", description: "Failed to update profile", variant: "destructive" }) }
    setIsSubmitting(false)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div style={{ maxWidth: 940, margin: "0 auto" }}>
        <FormHead
          collection="collection / profile"
          title="Profile"
          isEdit
          endpoint="/api/profile"
          dirtyCount={dirtyCount}
          submitting={isSubmitting}
          onDiscard={() => router.push("/admin/dashboard")}
        />
        <FieldTable>
          <Field name="image" type="blob url" renders="the hero portrait (4:5)" dirty={dirty("image")}>
            <ImageUpload value={formData.image ? [formData.image] : []} onChange={(urls) => set("image", urls[0] || "")} onRemove={() => set("image", "")} />
            {formData.image ? <div style={{ marginTop: 10 }}><ProfileImage src={formData.image} alt="Preview" size="xl" /></div> : null}
          </Field>
          <Field name="name" type="string · required" renders="the logo & page title" dirty={dirty("name")}>
            <input className="xray-input" value={formData.name} onChange={(e) => set("name", e.target.value)} required />
          </Field>
          <Field name="title" type="string · required" renders="the hero eyebrow" dirty={dirty("title")}>
            <input className="xray-input" value={formData.title} onChange={(e) => set("title", e.target.value)} required />
          </Field>
          <Field name="headline" type="string · ≤ 48" renders="the big hero headline" dirty={dirty("headline")}>
            <input className="xray-input" style={{ fontFamily: "var(--font-display), 'Bricolage Grotesque', sans-serif", fontSize: 18 }} value={formData.headline} onChange={(e) => set("headline", e.target.value)} placeholder="I build the part you actually touch." />
          </Field>
          <Field name="description" type="text · required" renders="the hero lede" dirty={dirty("description")}>
            <textarea className="xray-textarea" value={formData.description} onChange={(e) => set("description", e.target.value)} required />
          </Field>
          <Field name="availabilityStatus" type="string" renders="the status pill (blank = hidden)" dirty={dirty("availabilityStatus")}>
            <input className="xray-input" value={formData.availabilityStatus} onChange={(e) => set("availabilityStatus", e.target.value)} placeholder="e.g. Open to senior frontend & lead roles" />
          </Field>
          <Field name="aboutMe" type="text" renders="the About section" dirty={dirty("aboutMe")}>
            <textarea className="xray-textarea" style={{ minHeight: 120 }} value={formData.aboutMe} onChange={(e) => set("aboutMe", e.target.value)} />
          </Field>
          <Field name="email" type="email · required" renders="the contact email" dirty={dirty("email")}>
            <input className="xray-input" type="email" value={formData.email} onChange={(e) => set("email", e.target.value)} required />
          </Field>
          <Field name="phone" type="string" renders="the contact phone" dirty={dirty("phone")}>
            <input className="xray-input" value={formData.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field name="location" type="string" renders="· location in the hero" dirty={dirty("location")}>
            <input className="xray-input" value={formData.location} onChange={(e) => set("location", e.target.value)} />
          </Field>
          <Field name="metrics" type={`{value,label}[] · ${formData.metrics.length}`} renders="the hero stat row" dirty={dirty("metrics")}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: formData.metrics.length ? 8 : 0 }}>
              {formData.metrics.map((m: any, i: number) => (
                <div key={i} className="xray-chip" style={{ justifyContent: "space-between" }}>
                  <span><b style={{ color: "#4BE3C1" }}>{m.value}</b> · {m.label}</span>
                  <button type="button" onClick={() => set("metrics", formData.metrics.filter((_: any, j: number) => j !== i))} style={{ color: "#8FA3A0", display: "inline-flex" }}><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <input className="xray-input" style={{ width: 110 }} placeholder="6+" value={newMetric.value} onChange={(e) => setNewMetric({ ...newMetric, value: e.target.value })} />
              <input className="xray-input" placeholder="Years of experience" value={newMetric.label} onChange={(e) => setNewMetric({ ...newMetric, label: e.target.value })} />
              <button type="button" className="xray-iconbtn" style={{ height: 44, width: 44 }} onClick={addMetric}><Plus className="h-4 w-4" /></button>
            </div>
          </Field>
          <Field name="socialLinks" type={`{platform,url}[] · ${formData.socialLinks.length}`} renders="the hero & footer links" dirty={dirty("socialLinks")}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: formData.socialLinks.length ? 8 : 0 }}>
              {formData.socialLinks.map((link: SocialLink, i: number) => (
                <div key={i} className="xray-chip" style={{ justifyContent: "space-between", maxWidth: "100%" }}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.platform} · {link.url}</span>
                  <button type="button" onClick={() => set("socialLinks", formData.socialLinks.filter((_: any, j: number) => j !== i))} style={{ color: "#8FA3A0", display: "inline-flex", flex: "none" }}><X className="h-3 w-3" /></button>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <Popover open={openPlatformSelect} onOpenChange={setOpenPlatformSelect}>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="bg-transparent" style={{ minWidth: 150 }}>{newSocialLink.platform || "Platform"}</Button>
                </PopoverTrigger>
                <PopoverContent className="w-[220px] p-0">
                  <Command>
                    <CommandInput placeholder="Search platforms..." value={searchQuery} onValueChange={setSearchQuery} />
                    <CommandList>
                      <CommandEmpty>No platform found.</CommandEmpty>
                      <CommandGroup>
                        {platforms.map((p) => (
                          <CommandItem key={p.name} onSelect={() => { setNewSocialLink({ ...newSocialLink, platform: p.name, icon: p.icon }); setOpenPlatformSelect(false) }}>{p.name}</CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>
              <input className="xray-input" style={{ flex: "1 1 160px" }} placeholder="Username or full URL" value={newSocialLink.url}
                onChange={(e) => {
                  const platform = platforms.find((p) => p.name === newSocialLink.platform)
                  let url = e.target.value
                  if (platform && !url.startsWith("http")) url = platform.urlPattern.replace("[username]", e.target.value)
                  setNewSocialLink({ ...newSocialLink, url })
                }} />
              <button type="button" className="xray-iconbtn" style={{ height: 44, width: 44 }} onClick={addSocialLink}><Plus className="h-4 w-4" /></button>
            </div>
          </Field>
        </FieldTable>
      </div>
    </form>
  )
}
