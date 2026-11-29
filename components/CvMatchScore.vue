<script setup lang="ts">
import type { CvMatchAnalysis } from '~/types/cv-match'

const props = defineProps<{
  analysis: CvMatchAnalysis
}>()

const { t } = useI18n()

const hasScore = computed(() => props.analysis.adaptedScore !== null)
const coveredCount = computed(() =>
  props.analysis.requirements.filter(requirement => requirement.adaptedStatus === 'met').length,
)
const title = computed(() =>
  (props.analysis.improvement ?? 0) > 0
    ? t('match-title-improved')
    : t('match-title'),
)
</script>

<template>
  <div class="p-5 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-6">
      <div>
        <h2 id="match-report-title" class="text-xl font-bold text-slate-900 tracking-tight">
          {{ title }}
        </h2>
        <p class="text-sm text-slate-500 mt-1">
          {{ t('match-subtitle') }}
        </p>
      </div>
      <span class="inline-flex w-fit items-center px-2.5 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
        {{ t('adapted-badge') }}
      </span>
    </div>

    <template v-if="hasScore">
      <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p class="text-sm font-medium text-slate-600 mb-1">
            {{ t('match-score-label') }}
          </p>
          <p class="flex items-baseline gap-2 text-slate-900">
            <span class="text-5xl font-bold tracking-tight">{{ analysis.adaptedScore }}</span>
            <span class="text-lg text-slate-400 font-medium">/ 100</span>
          </p>
        </div>
        <p class="text-sm text-slate-600 sm:text-right sm:max-w-xs">
          {{ t('match-coverage', { covered: coveredCount, total: analysis.requirements.length }) }}
        </p>
      </div>

      <div
        class="mt-4 h-2.5 rounded-full bg-slate-100 overflow-hidden"
        role="progressbar"
        :aria-label="t('match-score-label')"
        :aria-valuenow="analysis.adaptedScore ?? 0"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div
          class="h-full rounded-full bg-violet-600 transition-[width] duration-700 motion-reduce:transition-none"
          :style="{ width: `${analysis.adaptedScore}%` }"
        />
      </div>

      <div class="mt-4 flex flex-wrap items-center gap-2 text-xs">
        <span class="px-2.5 py-1 rounded-md bg-slate-100 text-slate-600">
          {{ t('match-before', { score: analysis.initialScore }) }}
        </span>
        <span
          v-if="analysis.improvement"
          class="px-2.5 py-1 rounded-md bg-violet-50 text-violet-700 font-semibold"
        >
          {{ analysis.improvement > 0 ? '+' : '' }}{{ analysis.improvement }} {{ t('match-points') }}
        </span>
      </div>
    </template>

    <div v-else class="rounded-lg border border-amber-200 bg-amber-50 p-4">
      <p class="text-sm font-semibold text-amber-900">
        {{ t('match-insufficient-title') }}
      </p>
      <p class="text-sm text-amber-800 mt-1">
        {{ t('match-insufficient-description') }}
      </p>
    </div>

    <p class="flex items-start gap-2 mt-5 text-xs leading-relaxed text-slate-500">
      <svg class="w-4 h-4 mt-0.5 shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" aria-hidden="true">
        <path stroke-linecap="round" stroke-linejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
      </svg>
      {{ t('match-disclaimer') }}
    </p>
  </div>
</template>
