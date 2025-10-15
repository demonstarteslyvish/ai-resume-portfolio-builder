import { NextResponse } from "next/server"
import { generateObject } from "ai"
import { z } from "zod"

const OutputSchema = z.object({
  resumeMarkdown: z.string().describe("An ATS-friendly, well-structured resume in Markdown."),
  coverLetterMarkdown: z.string().describe("A tailored cover letter in Markdown."),
  portfolioMarkdown: z.string().describe("A concise portfolio page content in Markdown."),
})

const InputSchema = z.object({
  data: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string().optional().nullable(),
    location: z.string().optional().nullable(),
    title: z.string().optional().nullable(),
    summary: z.string().optional().nullable(),
    skillsCsv: z.string().optional().nullable(),
    education: z.string().optional().nullable(),
    experience: z.string().optional().nullable(),
    linkedin: z.string().optional().nullable(),
    github: z.string().optional().nullable(),
    website: z.string().optional().nullable(),
    targetRole: z.string().optional().nullable(),
    jobDescription: z.string().optional().nullable(),
    tone: z.enum(["professional", "friendly", "concise"]).optional().nullable(),
    format: z.enum(["ats", "creative"]).optional().nullable(),
    projects: z.array(
      z.object({
        name: z.string().optional().nullable(),
        description: z.string().optional().nullable(),
        tech: z.string().optional().nullable(),
        link: z.string().optional().nullable(),
      }),
    ),
  }),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = InputSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid input" }, { status: 400 })
    }
    const { data } = parsed.data

    const tone = data.tone || "professional"
    const format = data.format || "ats"
    const skillsList = (data.skillsCsv || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .join(", ")

    // Build a concise, deterministic prompt for reliable structured output
    const prompt = `
You are an expert career coach and technical writer.
Create three Markdown documents, tailored to the student's profile, using the schema provided.

Guidelines:
- Prioritize clarity, impact, and measurable results (quantify improvements where possible).
- Keep phrasing concise; write in a ${tone} tone.
- If "format" is "ats", ensure ATS-friendly structure with clear sections and simple formatting; avoid tables and images.
- If jobDescription is provided, align language and keywords to that role.
- Use provided links where relevant (LinkedIn, GitHub, project links).
- If some fields are missing, produce strong defaults based on role and typical student projects/experience.

Student Profile:
- Name: ${data.name}
- Title: ${data.title || ""}
- Email: ${data.email}
- Phone: ${data.phone || ""}
- Location: ${data.location || ""}
- Links: LinkedIn: ${data.linkedin || ""}, GitHub: ${data.github || ""}, Website: ${data.website || ""}
- Summary: ${data.summary || ""}
- Skills: ${skillsList || ""}
- Education:
${data.education || ""}
- Experience:
${data.experience || ""}
- Projects:
${data.projects.map((p, i) => `  - ${p?.name || `Project ${i + 1}`} | Tech: ${p?.tech || ""} | Link: ${p?.link || ""}\n    ${p?.description || ""}`).join("\n")}
- Target Role: ${data.targetRole || ""}
- Job Description (if any):
${data.jobDescription || ""}

Output Requirements:
1) resumeMarkdown:
   - Start with name and title on top.
   - Contact line with email, phone (if provided), location, and links.
   - Sections: Summary, Skills (comma-separated), Education, Experience (bullets), Projects (bullets), Achievements (optional).
   - Use bullet points and strong action verbs; keep lines readable for ATS.
2) coverLetterMarkdown:
   - Tailored to the Target Role and Job Description (if provided).
   - 3–5 concise paragraphs, include a brief closing and sign-off with the student's name.
3) portfolioMarkdown:
   - Short "About" section and "Selected Projects" with 2–4 entries summarizing impact, tech, and links.
   - Include a "Contact" section with email and relevant links.

Format: All three outputs must be valid Markdown.
    `.trim()

    const { object } = await generateObject({
      model: "openai/gpt-5", // uses Vercel AI Gateway; can be switched if needed
      schema: OutputSchema,
      prompt,
      maxOutputTokens: 2000,
      temperature: 0.7,
    })

    return NextResponse.json(object)
  } catch (err: any) {
    console.error("[v0] Generate error:", err?.message)
    return NextResponse.json({ error: "Generation failed" }, { status: 500 })
  }
}
