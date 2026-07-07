"use client"

import * as React from "react"
import { toast } from "sonner"
import { CopyIcon, EyeIcon, EyeOffIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

// root_pass is plaintext on the wire (api-spec.md §4.1 field notes) — mask by
// default and require an explicit click to reveal.
export function SecretField({ value }: { value: string }) {
  const [visible, setVisible] = React.useState(false)

  async function copy() {
    await navigator.clipboard.writeText(value)
    toast.success("Copied to clipboard")
  }

  return (
    <div className="flex items-center gap-1.5 font-mono text-sm">
      <span className="min-w-0 truncate">{visible ? value : "•".repeat(12)}</span>
      <Button
        variant="ghost"
        size="icon-xs"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Hide" : "Reveal"}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </Button>
      <Button variant="ghost" size="icon-xs" onClick={copy} aria-label="Copy">
        <CopyIcon />
      </Button>
    </div>
  )
}
