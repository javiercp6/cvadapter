import type { Cv } from './cvfy'

export const MATCH_STATUSES = ['met', 'partial', 'missing'] as const
export const MATCH_IMPORTANCE = ['required', 'preferred'] as const

export type MatchStatus = (typeof MATCH_STATUSES)[number]
export type MatchImportance = (typeof MATCH_IMPORTANCE)[number]
export type MatchVersion = 'original' | 'adapted'

export interface CvMatchRequirement {
  id: string
  name: string
  importance: MatchImportance
  originalStatus: MatchStatus
  adaptedStatus: MatchStatus
  originalEvidence: string | null
  adaptedEvidence: string | null
  suggestion: string | null
}

export interface CvMatchAnalysis {
  initialScore: number | null
  adaptedScore: number | null
  improvement: number | null
  requirements: CvMatchRequirement[]
}

export interface AdapterCvResponse {
  success: boolean
  resultado: Cv
  analisis: CvMatchAnalysis
}
