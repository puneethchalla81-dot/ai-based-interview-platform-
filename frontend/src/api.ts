export type InterviewRecord = {
  id: string
  role: string
  difficulty: string
  durationMinutes: number
  answers: string[]
  answerCount: number
  createdAt: string
}

export type DashboardStats = {
  sessionCount: number
  averageScore: number | null
  totalPracticeMinutes: number
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
  })
  const result = await response.json()
  if (!response.ok) {
    throw new Error(typeof result.error === "string" ? result.error : `Request failed (${response.status}).`)
  }
  return result as T
}

export function getDashboard() {
  return request<DashboardStats>("/api/dashboard")
}

export function getInterviews() {
  return request<InterviewRecord[]>("/api/interviews")
}

export function saveInterview(interview: {
  role: string
  difficulty: string
  durationMinutes: number
  answers: string[]
}) {
  return request<InterviewRecord>("/api/interviews", {
    method: "POST",
    body: JSON.stringify(interview),
  })
}
