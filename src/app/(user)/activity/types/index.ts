export interface UnifiedLog {
  id: string
  type: "FINANCE" | "TASK" | "PROJECT" | "SOCIAL" | "TRAVEL" | "AI_ACCESS"
  title: string
  description: string
  timestamp: string
  accessedData?: string[]
}
