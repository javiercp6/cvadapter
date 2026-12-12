import {
  type CvMatchAnalysis,
  type CvMatchRequirement,
  MATCH_IMPORTANCE,
  MATCH_QUALITY_LEVELS,
  MATCH_STATUSES,
  type MatchImportance,
  type MatchQuality,
  type MatchStatus,
  type MatchVersion,
} from '~/types/cv-match'

const STATUS_POINTS: Record<MatchStatus, number> = {
  met: 1,
  partial: 0.5,
  missing: 0,
}

const QUALITY_POINTS: Record<MatchQuality, number> = {
  weak: 0,
  adequate: 0.5,
  strong: 1,
}

const IMPORTANCE_WEIGHTS: Record<MatchImportance, number> = {
  required: 2,
  preferred: 1,
}

const COVERAGE_WEIGHT = 0.6
const TERMINOLOGY_WEIGHT = 0.25
const CLARITY_WEIGHT = 0.15
const MAX_REQUIREMENTS = 6

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMatchStatus(value: unknown): value is MatchStatus {
  return typeof value === 'string' && MATCH_STATUSES.includes(value as MatchStatus)
}

function isMatchImportance(value: unknown): value is MatchImportance {
  return typeof value === 'string' && MATCH_IMPORTANCE.includes(value as MatchImportance)
}

function isMatchQuality(value: unknown): value is MatchQuality {
  return typeof value === 'string' && MATCH_QUALITY_LEVELS.includes(value as MatchQuality)
}

function cleanText(value: unknown, maxLength = 500): string | null {
  if (typeof value !== 'string')
    return null

  const text = value.trim()
  return text ? text.slice(0, maxLength) : null
}

function collectText(value: unknown): string[] {
  if (typeof value === 'string')
    return [value]
  if (Array.isArray(value))
    return value.flatMap(collectText)
  if (isRecord(value))
    return Object.values(value).flatMap(collectText)
  return []
}

function hasSourceEvidence(evidence: string | null, sources: string[]): evidence is string {
  return evidence !== null && sources.some(source => source.includes(evidence))
}

function normalizeRequirement(
  value: unknown,
  index: number,
  originalSources: string[],
  adaptedSources: string[],
): CvMatchRequirement | null {
  if (!isRecord(value))
    return null

  const name = cleanText(value.name, 120)
  if (!name || !isMatchImportance(value.importance)
    || !isMatchStatus(value.original_status) || !isMatchStatus(value.adapted_status)
    || !isMatchQuality(value.original_terminology) || !isMatchQuality(value.adapted_terminology)
    || !isMatchQuality(value.original_clarity) || !isMatchQuality(value.adapted_clarity)) {
    return null
  }

  const originalEvidence = cleanText(value.original_evidence, 240)
  const adaptedEvidence = cleanText(value.adapted_evidence, 240)
  const hasOriginalEvidence = hasSourceEvidence(originalEvidence, originalSources)
  const hasAdaptedEvidence = hasSourceEvidence(adaptedEvidence, adaptedSources)

  return {
    id: `requirement-${index + 1}`,
    name,
    importance: value.importance,
    originalStatus: value.original_status,
    adaptedStatus: value.adapted_status,
    originalTerminology: value.original_status === 'missing' || !hasOriginalEvidence ? 'weak' : value.original_terminology,
    adaptedTerminology: value.adapted_status === 'missing' || !hasAdaptedEvidence ? 'weak' : value.adapted_terminology,
    originalClarity: value.original_status === 'missing' || !hasOriginalEvidence ? 'weak' : value.original_clarity,
    adaptedClarity: value.adapted_status === 'missing' || !hasAdaptedEvidence ? 'weak' : value.adapted_clarity,
    originalEvidence: hasOriginalEvidence ? originalEvidence : null,
    adaptedEvidence: hasAdaptedEvidence ? adaptedEvidence : null,
    suggestion: value.adapted_status === 'met' ? null : cleanText(value.suggestion, 240),
  }
}

export function calculateMatchScore(
  requirements: CvMatchRequirement[],
  version: MatchVersion,
): number | null {
  if (!requirements.length)
    return null

  const statusKey = version === 'original' ? 'originalStatus' : 'adaptedStatus'
  const terminologyKey = version === 'original' ? 'originalTerminology' : 'adaptedTerminology'
  const clarityKey = version === 'original' ? 'originalClarity' : 'adaptedClarity'
  const evidenceKey = version === 'original' ? 'originalEvidence' : 'adaptedEvidence'
  const { earned, possible } = requirements.reduce(
    (totals, requirement) => {
      const weight = IMPORTANCE_WEIGHTS[requirement.importance]
      const coverage = STATUS_POINTS[requirement[statusKey]]
      const hasEvidence = coverage > 0 && Boolean(requirement[evidenceKey])
      const terminology = hasEvidence ? QUALITY_POINTS[requirement[terminologyKey]] : 0
      const clarity = hasEvidence ? QUALITY_POINTS[requirement[clarityKey]] : 0
      const qualityFactor = COVERAGE_WEIGHT
        + TERMINOLOGY_WEIGHT * terminology
        + CLARITY_WEIGHT * clarity

      totals.earned += coverage * qualityFactor * weight
      totals.possible += weight
      return totals
    },
    { earned: 0, possible: 0 },
  )

  return possible ? Math.round((earned / possible) * 100) : null
}

export function buildCvMatchAnalysis(payload: unknown, originalCv: unknown): CvMatchAnalysis {
  const rawRequirements = isRecord(payload) && Array.isArray(payload.requirements)
    ? payload.requirements
    : []
  const originalSources = collectText(originalCv)
  const adaptedSources = collectText(isRecord(payload) ? payload.adapted_cv : null)

  const requirements = rawRequirements
    .slice(0, MAX_REQUIREMENTS)
    .map((value, index) => normalizeRequirement(value, index, originalSources, adaptedSources))
    .filter((requirement): requirement is CvMatchRequirement => requirement !== null)

  const initialScore = calculateMatchScore(requirements, 'original')
  const adaptedScore = calculateMatchScore(requirements, 'adapted')

  return {
    initialScore,
    adaptedScore,
    improvement: initialScore === null || adaptedScore === null
      ? null
      : adaptedScore - initialScore,
    requirements,
  }
}
