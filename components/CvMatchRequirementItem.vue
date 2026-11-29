<script setup lang="ts">
import type { CvMatchRequirement } from '~/types/cv-match'

const props = defineProps<{
  requirement: CvMatchRequirement
  gap?: boolean
}>()

const { t } = useI18n()
const evidence = computed(() =>
  props.gap
    ? props.requirement.adaptedEvidence || props.requirement.originalEvidence
    : props.requirement.adaptedEvidence,
)
</script>

<template>
  <li class="py-3 first:pt-0 last:pb-0">
    <div class="flex items-start gap-2.5">
      <span
        class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
        :class="gap ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'"
        aria-hidden="true"
      >
        <svg v-if="!gap" class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
        </svg>
        <svg v-else class="w-3.5 h-3.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m0 3.75h.008v.008H12v-.008Z" />
        </svg>
      </span>

      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p class="text-sm font-medium text-slate-800">
            {{ requirement.name }}
          </p>
          <span v-if="requirement.importance === 'required'" class="text-[11px] font-medium text-slate-500">
            · {{ t('match-required') }}
          </span>
          <span v-if="gap" class="text-[11px] font-medium text-amber-700">
            · {{ requirement.adaptedStatus === 'partial' ? t('match-partial') : t('match-missing') }}
          </span>
        </div>

        <p v-if="evidence" class="mt-1 text-xs leading-relaxed text-slate-500 italic">
          “{{ evidence }}”
        </p>
        <p v-if="gap && requirement.suggestion" class="mt-1.5 text-xs leading-relaxed text-slate-600">
          {{ requirement.suggestion }}
        </p>
      </div>
    </div>
  </li>
</template>
