"use client"

import type React from "react"
import ReactMarkdown from "react-markdown"
import { Spinner } from "@/components/ui/spinner"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"

type BuilderResponse = {
  resumeMarkdown: string
  coverLetterMarkdown: string
  portfolioMarkdown: string
}

type FormData = {
  name: string
  email: string
  phone?: string
  location?: string
  title?: string
  summary?: string
  skillsCsv?: string
  education?: string
  experience?: string
  linkedin?: string
  github?: string
  website?: string
  targetRole?: string
  jobDescription?: string
  tone?: "professional" | "friendly" | "concise"
  format?: "ats" | "creative"
  projects: Array<{
    name: string
    description: string
    tech?: string
    link?: string
  }>
}

const initialData: FormData = {
  name: "",
  email: "",
  phone: "",
  location: "",
  title: "",
  summary: "",
  skillsCsv: "",
  education: "",
  experience: "",
  linkedin: "",
  github: "",
  website: "",
  targetRole: "",
  jobDescription: "",
  tone: "professional",
  format: "ats",
  projects: [{ name: "", description: "", tech: "", link: "" }],
}

export default function ResumeBuilderForm() {
  const [data, setData] = useState<FormData>(initialData)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<BuilderResponse | null>(null)
  const [activeTab, setActiveTab] = useState<"resume" | "cover" | "portfolio">("resume")

  const canSubmit = useMemo(() => {
    return data.name.trim() && data.email.trim()
  }, [data.name, data.email])

  function updateField<K extends keyof FormData>(key: K, value: FormData[K]) {
    setData((prev) => ({ ...prev, [key]: value }))
  }

  function updateProject(idx: number, patch: Partial<FormData["projects"][number]>) {
    setData((prev) => {
      const next = [...prev.projects]
      next[idx] = { ...next[idx], ...patch }
      return { ...prev, projects: next }
    })
  }

  function addProject() {
    setData((prev) => ({
      ...prev,
      projects: [...prev.projects, { name: "", description: "", tech: "", link: "" }],
    }))
  }

  function removeProject(idx: number) {
    setData((prev) => {
      const next = prev.projects.filter((_, i) => i !== idx)
      return { ...prev, projects: next.length ? next : [{ name: "", description: "", tech: "", link: "" }] }
    })
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      })
      if (!res.ok) {
        const t = await res.text()
        throw new Error(t || "Failed to generate")
      }
      const json = (await res.json()) as BuilderResponse
      setResult(json)
      setActiveTab("resume")
    } catch (err: any) {
      setError(err?.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  async function copyText(text?: string) {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
    } catch {}
  }

  function downloadText(name: string, text?: string) {
    if (!text) return
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${name}.md`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Your Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="grid grid-cols-1 gap-5">
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <Label htmlFor="name">Full name</Label>
                <Input id="name" value={data.name} onChange={(e) => updateField("name", e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="title">Headline / Title</Label>
                <Input
                  id="title"
                  value={data.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. Computer Science Student"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={data.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" value={data.phone} onChange={(e) => updateField("phone", e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input id="location" value={data.location} onChange={(e) => updateField("location", e.target.value)} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="skills">Skills (comma-separated)</Label>
                <Input
                  id="skills"
                  value={data.skillsCsv}
                  onChange={(e) => updateField("skillsCsv", e.target.value)}
                  placeholder="Python, React, SQL, Data Structures"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="linkedin">LinkedIn</Label>
                <Input
                  id="linkedin"
                  value={data.linkedin || ""}
                  onChange={(e) => updateField("linkedin", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="github">GitHub</Label>
                <Input id="github" value={data.github || ""} onChange={(e) => updateField("github", e.target.value)} />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="website">Website / Portfolio URL</Label>
                <Input
                  id="website"
                  value={data.website || ""}
                  onChange={(e) => updateField("website", e.target.value)}
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="summary">About / Summary (optional)</Label>
                <Textarea
                  id="summary"
                  rows={3}
                  value={data.summary || ""}
                  onChange={(e) => updateField("summary", e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="education">Education (freeform)</Label>
                <Textarea
                  id="education"
                  rows={3}
                  value={data.education || ""}
                  onChange={(e) => updateField("education", e.target.value)}
                  placeholder={
                    "BS in Computer Science, XYZ University (2022–2026)\nRelevant coursework: Algorithms, Databases, ML"
                  }
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="experience">Experience (freeform)</Label>
                <Textarea
                  id="experience"
                  rows={4}
                  value={data.experience || ""}
                  onChange={(e) => updateField("experience", e.target.value)}
                  placeholder={
                    "Software Intern, ABC Corp (Jun–Aug 2024)\n- Built internal dashboard in React improving ops by 20%\n- Automated data sync scripts with Python"
                  }
                />
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-medium">Projects</h3>
                <Button type="button" variant="secondary" onClick={addProject}>
                  Add project
                </Button>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {data.projects.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-1 gap-3 rounded-md border p-4">
                    <div className="grid gap-2">
                      <Label>Project name</Label>
                      <Input value={p.name} onChange={(e) => updateProject(idx, { name: e.target.value })} />
                    </div>
                    <div className="grid gap-2">
                      <Label>Description</Label>
                      <Textarea
                        rows={3}
                        value={p.description}
                        onChange={(e) => updateProject(idx, { description: e.target.value })}
                      />
                    </div>
                    <div className="grid gap-2 md:grid-cols-2">
                      <div className="grid gap-2">
                        <Label>Tech (comma-separated)</Label>
                        <Input value={p.tech || ""} onChange={(e) => updateProject(idx, { tech: e.target.value })} />
                      </div>
                      <div className="grid gap-2">
                        <Label>Link (optional)</Label>
                        <Input value={p.link || ""} onChange={(e) => updateProject(idx, { link: e.target.value })} />
                      </div>
                    </div>

                    <div className="flex items-center justify-end">
                      <Button type="button" variant="ghost" onClick={() => removeProject(idx)}>
                        Remove
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label htmlFor="tone">Tone</Label>
                <select
                  id="tone"
                  className={cn("h-10 w-full rounded-md border bg-background px-3")}
                  value={data.tone}
                  onChange={(e) => updateField("tone", e.target.value as FormData["tone"])}
                >
                  <option value="professional">Professional</option>
                  <option value="friendly">Friendly</option>
                  <option value="concise">Concise</option>
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="format">Format</Label>
                <select
                  id="format"
                  className={cn("h-10 w-full rounded-md border bg-background px-3")}
                  value={data.format}
                  onChange={(e) => updateField("format", e.target.value as FormData["format"])}
                >
                  <option value="ats">ATS-friendly</option>
                  <option value="creative">Creative</option>
                </select>
              </div>
              <div className="grid gap-2 md:col-span-1 md:row-span-2">
                <Label htmlFor="targetRole">Target role</Label>
                <Input
                  id="targetRole"
                  value={data.targetRole || ""}
                  onChange={(e) => updateField("targetRole", e.target.value)}
                  placeholder="e.g. Software Engineer Intern"
                />
              </div>
              <div className="grid gap-2 md:col-span-2">
                <Label htmlFor="jd">Job description (optional)</Label>
                <Textarea
                  id="jd"
                  rows={3}
                  value={data.jobDescription || ""}
                  onChange={(e) => updateField("jobDescription", e.target.value)}
                  placeholder="Paste a job description to tailor output"
                />
              </div>
            </section>

            {error ? (
              <div className="rounded-md border border-destructive/40 bg-accent/40 p-3 text-sm">{error}</div>
            ) : null}

            <div className="flex items-center gap-3">
              <Button type="submit" disabled={!canSubmit || loading}>
                {loading ? (
                  <span className="inline-flex items-center gap-2">
                    <Spinner className="h-4 w-4" />
                    Generating...
                  </span>
                ) : (
                  "Generate"
                )}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setData(initialData)
                  setResult(null)
                }}
              >
                Reset
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Results</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <TabButton label="Resume" active={activeTab === "resume"} onClick={() => setActiveTab("resume")} />
            <TabButton label="Cover Letter" active={activeTab === "cover"} onClick={() => setActiveTab("cover")} />
            <TabButton label="Portfolio" active={activeTab === "portfolio"} onClick={() => setActiveTab("portfolio")} />
          </div>

          {!result ? (
            <div className="text-sm text-muted-foreground">
              Fill out your details and click Generate to see results here.
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    copyText(
                      activeTab === "resume"
                        ? result.resumeMarkdown
                        : activeTab === "cover"
                          ? result.coverLetterMarkdown
                          : result.portfolioMarkdown,
                    )
                  }
                >
                  Copy
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    downloadText(
                      activeTab,
                      activeTab === "resume"
                        ? result.resumeMarkdown
                        : activeTab === "cover"
                          ? result.coverLetterMarkdown
                          : result.portfolioMarkdown,
                    )
                  }
                >
                  Download .md
                </Button>
              </div>

              <div className="rounded-md border bg-card p-4 text-sm leading-relaxed">
                <ReactMarkdown>
                  {activeTab === "resume"
                    ? result.resumeMarkdown
                    : activeTab === "cover"
                      ? result.coverLetterMarkdown
                      : result.portfolioMarkdown}
                </ReactMarkdown>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function TabButton({
  label,
  active,
  onClick,
}: {
  label: string
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-9 rounded-md border px-3 text-sm",
        active ? "bg-primary text-primary-foreground" : "bg-background text-foreground",
      )}
      aria-pressed={active}
    >
      {label}
    </button>
  )
}
