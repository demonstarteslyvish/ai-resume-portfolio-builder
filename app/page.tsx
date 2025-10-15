import { Suspense } from "react"
import ResumeBuilderForm from "@/components/resume-builder-form"

export default function Page() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-pretty text-3xl font-semibold">AI Resume & Portfolio Builder</h1>
        <p className="mt-2 text-muted-foreground">
          Generate an ATS-friendly resume, tailored cover letter, and polished portfolio content from your details.
        </p>
      </header>

      <Suspense fallback={<div className="text-muted-foreground">Loading...</div>}>
        <ResumeBuilderForm />
      </Suspense>
    </main>
  )
}
