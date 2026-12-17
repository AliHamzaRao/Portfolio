"use client"

import { Button } from "@/components/ui/button"
import { upload } from "@vercel/blob/client"
import { ImagePlus, X } from "lucide-react"
import Image from "next/image"
import type React from "react"
import { useCallback, useRef, useState } from "react"

interface ImageUploadProps {
  onChange: (value: string[]) => void
  onRemove: (value: string) => void
  value: string[]
  multiple?: boolean
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onChange, onRemove, value, multiple = false }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const onUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return
      setError(null)
      setLoading(true)
      try {
        const blob = await upload(file.name, file, { access: "public", handleUploadUrl: "/api/upload" })
        // Single-image fields replace; multi-image fields append.
        onChange(multiple ? [...value, blob.url] : [blob.url])
      } catch (err) {
        console.error("Error uploading file:", err)
        setError(err instanceof Error ? err.message : "Upload failed")
      } finally {
        setLoading(false)
        if (inputRef.current) inputRef.current.value = ""
      }
    },
    [onChange, value, multiple],
  )

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button type="button" variant="secondary" onClick={() => inputRef.current?.click()} disabled={loading}>
          <ImagePlus className="h-4 w-4 mr-2" />
          {loading ? "Uploading…" : value.length ? "Replace image" : "Upload Image"}
        </Button>
        <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onUpload} disabled={loading} />
        {error ? <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 11, color: "#FF3D7F" }}>{error}</span> : null}
      </div>
      {value.length > 0 && (
        <div className={multiple ? "grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4" : "flex"}>
          {value.filter((u) => typeof u === "string" && u).map((url) => (
            <div key={url} className="relative group aspect-square" style={{ width: multiple ? undefined : 160 }}>
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                <Button type="button" variant="destructive" size="icon" onClick={() => onRemove(url)}><X className="h-4 w-4" /></Button>
              </div>
              <Image src={url || "/placeholder.svg"} alt="Upload" className="rounded-md object-cover" fill sizes="(max-width: 768px) 100px, 200px" />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
