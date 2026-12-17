"use client"

import type React from "react"

import { useEffect, useState } from "react"
import AdminLayout from "@/components/admin/AdminLayout"
import { Masthead, RenderTag } from "@/components/admin/xray-kit"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Trash2, Search, ExternalLink } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { fetchSocialPlatformsFromAPI } from "@/lib/social-platforms-service"
import { useProfile } from "@/contexts/ProfileContext"

interface SocialPlatform {
  name: string
  icon: string
  urlPattern: string
}

interface SocialLink {
  platform: string
  url: string
  icon: string
}

export default function SocialsPage() {
  const { toast } = useToast()
  const { profile, refreshProfile } = useProfile()
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [platforms, setPlatforms] = useState<SocialPlatform[]>([])
  const [filteredPlatforms, setFilteredPlatforms] = useState<SocialPlatform[]>([])
  const [showPlatformSelector, setShowPlatformSelector] = useState(false)
  const [newSocialLink, setNewSocialLink] = useState<SocialLink>({
    platform: "",
    url: "",
    icon: "",
  })
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([])

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load available platforms
        const availablePlatforms = await fetchSocialPlatformsFromAPI()
        setPlatforms(availablePlatforms)
        setFilteredPlatforms(availablePlatforms)

        // Load existing social links from profile
        if (profile && profile.socialLinks) {
          setSocialLinks(profile.socialLinks)
        }
      } catch (error) {
        console.error("Error loading data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [profile])

  useEffect(() => {
    if (searchQuery) {
      const filtered = platforms.filter((platform) => platform.name.toLowerCase().includes(searchQuery.toLowerCase()))
      setFilteredPlatforms(filtered)
    } else {
      setFilteredPlatforms(platforms)
    }
  }, [searchQuery, platforms])

  const handleSelectPlatform = (platform: SocialPlatform) => {
    setNewSocialLink({
      platform: platform.name,
      url: platform.urlPattern.replace("[username]", ""),
      icon: platform.icon,
    })
    setShowPlatformSelector(false)
  }

  const handleAddSocialLink = async () => {
    if (!newSocialLink.platform || !newSocialLink.url) {
      toast({
        title: "Error",
        description: "Please select a platform and enter a URL",
        variant: "destructive",
      })
      return
    }

    try {
      // Add to local state
      const updatedLinks = [...socialLinks, newSocialLink]
      setSocialLinks(updatedLinks)

      // Update profile
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          socialLinks: updatedLinks,
        }),
      })

      if (!response.ok) throw new Error("Failed to update social links")

      await refreshProfile()

      toast({
        title: "Success",
        description: "Social link added successfully",
      })

      // Reset form
      setNewSocialLink({
        platform: "",
        url: "",
        icon: "",
      })
    } catch (error) {
      console.error("Error adding social link:", error)
      toast({
        title: "Error",
        description: "Failed to add social link",
        variant: "destructive",
      })
    }
  }

  const handleRemoveSocialLink = async (index: number) => {
    try {
      // Remove from local state
      const updatedLinks = socialLinks.filter((_, i) => i !== index)
      setSocialLinks(updatedLinks)

      // Update profile
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...profile,
          socialLinks: updatedLinks,
        }),
      })

      if (!response.ok) throw new Error("Failed to update social links")

      await refreshProfile()

      toast({
        title: "Success",
        description: "Social link removed successfully",
      })
    } catch (error) {
      console.error("Error removing social link:", error)
      toast({
        title: "Error",
        description: "Failed to remove social link",
        variant: "destructive",
      })
    }
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <p>Loading social platforms...</p>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div style={{ maxWidth: 880, margin: "0 auto" }}>
        <Masthead collection="site / social links" meta={`${socialLinks.length} connected`} title="Social links" />
        <div className="xray-sectlabel" style={{ marginBottom: 14 }}>renders the <span style={{ color: "#4BE3C1" }}>/ · contact</span> row &amp; footer</div>

        <div className="xray-panel" style={{ padding: 18, marginBottom: 20 }}>
          <div className="xray-sectlabel" style={{ marginBottom: 12 }}>Add a link</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            <div style={{ flex: "1 1 220px", minWidth: 0 }}>
              <div style={{ position: "relative" }}>
                <Button variant="outline" className="w-full justify-between" onClick={() => setShowPlatformSelector(!showPlatformSelector)}>
                  {newSocialLink.platform || "Select a platform"}
                  <ChevronDown className="h-4 w-4 opacity-50" />
                </Button>
                {showPlatformSelector && (
                  <div style={{ position: "absolute", zIndex: 10, marginTop: 4, maxHeight: 256, width: "100%", overflow: "auto", borderRadius: 12, border: "1px solid #1E2830", background: "#0F1318", padding: 8, boxShadow: "0 20px 50px rgba(0,0,0,.5)" }}>
                    <div style={{ position: "sticky", top: 0, background: "#0F1318", paddingBottom: 8 }}>
                      <div style={{ position: "relative" }}>
                        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input placeholder="Search platforms..." className="pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                      {filteredPlatforms.map((platform) => (
                        <Button key={platform.name} variant="ghost" className="w-full justify-start" onClick={() => handleSelectPlatform(platform)}>{platform.name}</Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
            <div style={{ flex: "1 1 220px", minWidth: 0 }}>
              <Input value={newSocialLink.url} onChange={(e) => setNewSocialLink({ ...newSocialLink, url: e.target.value })} placeholder="https://..." />
            </div>
            <button className="xray-cta" onClick={handleAddSocialLink} disabled={!newSocialLink.platform || !newSocialLink.url} style={{ opacity: !newSocialLink.platform || !newSocialLink.url ? 0.5 : 1 }}><Plus className="h-4 w-4" /> Add</button>
          </div>
        </div>

        {socialLinks.length === 0 ? (
          <div className="xray-emptybox"><p className="xray-meta" style={{ margin: 0 }}>No social links yet.</p></div>
        ) : (
          <div className="xray-panel">
            {socialLinks.map((link, index) => (
              <div key={index} className="xray-row">
                <div style={{ display: "flex", height: 38, width: 38, flex: "none", alignItems: "center", justifyContent: "center", borderRadius: 999, border: "1px solid #1E2830", background: "#0F1318" }}>
                  <img src={`https://cdn.simpleicons.org/${link.icon}`} alt={link.platform} style={{ height: 18, width: 18 }} onError={(e) => { (e.currentTarget as HTMLImageElement).src = "/placeholder.svg?height=20&width=20" }} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="xray-title">{link.platform}</div>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="xray-meta" style={{ display: "inline-flex", alignItems: "center", gap: 4, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {link.url}<ExternalLink className="h-3 w-3" style={{ flex: "none" }} />
                  </a>
                </div>
                <RenderTag>&lt;Social /&gt;</RenderTag>
                <button className="xray-iconbtn danger" onClick={() => handleRemoveSocialLink(index)} aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  )
}

function ChevronDown(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}
