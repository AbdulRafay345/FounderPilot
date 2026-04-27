import { NextRequest, NextResponse } from "next/server"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const username = searchParams.get("username")
  const token = req.headers.get("x-github-token") || process.env.GITHUB_TOKEN || ""

  if (!username) {
    return NextResponse.json({ error: "GitHub username required" }, { status: 400 })
  }

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  }
  if (token) headers["Authorization"] = `Bearer ${token}`

  try {
    const events = []

    // Fetch recent events for the user
    const eventsRes = await fetch(
      `https://api.github.com/users/${username}/events?per_page=10`,
      { headers }
    )

    if (eventsRes.ok) {
      const ghEvents = await eventsRes.json()
      for (const e of ghEvents.slice(0, 6)) {
        let title = ""
        let description = ""
        let type: "alert" | "warning" | "error" | "success" = "success"

        if (e.type === "PushEvent") {
          const commits = e.payload?.commits?.length || 0
          title = `GitHub Push: ${e.repo?.name}`
          description = `${commits} commit${commits !== 1 ? "s" : ""} pushed to ${e.payload?.ref?.replace("refs/heads/", "") || "main"}`
          type = "success"
        } else if (e.type === "PullRequestEvent") {
          title = `PR ${e.payload?.action}: ${e.repo?.name}`
          description = `#${e.payload?.pull_request?.number} — ${e.payload?.pull_request?.title}`
          type = e.payload?.action === "closed" ? "success" : "warning"
        } else if (e.type === "IssuesEvent") {
          title = `Issue ${e.payload?.action}: ${e.repo?.name}`
          description = `#${e.payload?.issue?.number} — ${e.payload?.issue?.title}`
          type = e.payload?.action === "opened" ? "alert" : "success"
        } else if (e.type === "WorkflowRunEvent") {
          const conclusion = e.payload?.workflow_run?.conclusion
          title = `CI/CD: ${e.repo?.name}`
          description = `Workflow "${e.payload?.workflow?.name}" — ${conclusion || "running"}`
          type = conclusion === "failure" ? "error" : conclusion === "success" ? "success" : "warning"
        } else {
          continue
        }

        events.push({
          id: `gh-${e.id}`,
          source: "github",
          icon: "Github",
          title,
          time: getTimeAgo(new Date(e.created_at)),
          description,
          type,
        })
      }
    }

    return NextResponse.json({ events })
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    console.error("GitHub fetch error:", msg)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

function getTimeAgo(date: Date): string {
  const now = new Date()
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000)
  if (diff < 60) return `${diff}s ago`
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}
