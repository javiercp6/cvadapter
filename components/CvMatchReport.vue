<script setup lang="ts">
import type { CvMatchAnalysis } from '~/types/cv-match'

const props = defineProps<{
  analysis: CvMatchAnalysis
}>()

const emit = defineEmits<{
  review: []
}>()

const { t } = useI18n()
const coveredRequirements = computed(() =>
  props.analysis.requirements.filter(requirement => requirement.adaptedStatus === 'met'),
)
const gapRequirements = computed(() =>
  props.analysis.requirements.filter(requirement => requirement.adaptedStatus !== 'met'),
)
</script>

<template>
  <section
    class="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden focus:outline-none"
    aria-labelledby="match-report-title"
    tabindex="-1"
  >
    <CvMatchScore :analysis="analysis" />

    <div v-if="analysis.requirements.length" class="grid grid-cols-1 md:grid-cols-2 border-t border-slate-100">
      <div class="p-5 sm:p-6 border-b md:border-b-0 md:border-r border-slate-100">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">
          {{ t('match-covered-title') }}
        </h3>
        <ul v-if="coveredRequirements.length" class="divide-y divide-slate-100">
          <CvMatchRequirementItem
            v-for="requirement in coveredRequirements"
            :key="requirement.id"
            :requirement="requirement"
          />
        </ul>
        <p v-else class="text-sm text-slate-500">
          {{ t('match-covered-empty') }}
        </p>
      </div>

      <div class="p-5 sm:p-6">
        <h3 class="text-sm font-semibold text-slate-900 mb-4">
          {{ t('match-gaps-title') }}
        </h3>
        <ul v-if="gapRequirements.length" class="divide-y divide-slate-100">
          <CvMatchRequirementItem
            v-for="requirement in gapRequirements"
            :key="requirement.id"
            :requirement="requirement"
            gap
          />
        </ul>
        <p v-else class="text-sm text-slate-500">
          {{ t('match-gaps-empty') }}
        </p>
      </div>
    </div>

    <div class="p-5 sm:p-6 bg-slate-50 border-t border-slate-100">
      <button
        type="button"
        class="w-full sm:w-auto sm:min-w-56 px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2"
        @click="emit('review')"
      >
        {{ t('match-review-cv') }}
      </button>
    </div>
  </section>
</template>
