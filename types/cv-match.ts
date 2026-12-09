import type { Cv } from './cvfy'

export const MATCH_STATUSES = ['met', 'partial', 'missing'] as const
export const MATCH_IMPORTANCE = ['required', 'preferred'] as const
export const MATCH_QUALITY_LEVELS = ['weak', 'adequate', 'strong'] as const

export type MatchStatus = (typeof MATCH_STATUSES)[number]
export type MatchImportance = (typeof MATCH_IMPORTANCE)[number]
export type MatchQuality = (typeof MATCH_QUALITY_LEVELS)[number]
export type MatchVersion = 'original' | 'adapted'

export interface CvMatchRequirement {
  id: string
  name: string
  importance: MatchImportance
  originalStatus: MatchStatus
  adaptedStatus: MatchStatus
  originalTerminology: MatchQuality
  adaptedTerminology: MatchQuality
  originalClarity: MatchQuality
  adaptedClarity: MatchQuality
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
