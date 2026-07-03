<template>
  <div class="grid vitals">
    <div v-for="v in latestVitals" :key="v.code" class="vital">
      <span class="label">{{ v.display }}</span>
      <span class="value" :class="{ high: v.flag === 'high' }">{{ v.value }} <small>{{ v.unit }}</small></span>
    </div>
    <p v-if="!latestVitals.length" class="empty">尚無生命徵象資料。</p>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({ observations: { type: Array, default: () => [] } });

// crude reference ranges purely for demo highlighting
const HIGH_THRESHOLDS = {
  "8480-6": 130, // systolic
  "8462-4": 85, // diastolic
  "2339-0": 126, // glucose
};

const latestVitals = computed(() => {
  const seen = new Map();
  for (const obs of props.observations) {
    const coding = obs.code?.coding?.[0];
    if (!coding) continue;
    if (seen.has(coding.code)) continue; // observations are pre-sorted newest first
    seen.set(coding.code, {
      code: coding.code,
      display: obs.code.text || coding.display,
      value: obs.valueQuantity?.value,
      unit: obs.valueQuantity?.unit,
      flag: HIGH_THRESHOLDS[coding.code] && obs.valueQuantity?.value > HIGH_THRESHOLDS[coding.code] ? "high" : null,
    });
  }
  return [...seen.values()];
});
</script>

<style scoped>
.vitals {
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}
.vital {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  background: #f0f6f5;
  border-radius: 10px;
  padding: 0.7rem 0.9rem;
}
.label {
  font-size: 0.78rem;
  color: #4a615e;
}
.value {
  font-size: 1.3rem;
  font-weight: 700;
  color: #0a3a38;
}
.value.high {
  color: #a11d1d;
}
.value small {
  font-size: 0.7rem;
  font-weight: 400;
  color: #4a615e;
}
.empty {
  color: #6b8582;
  font-size: 0.9rem;
}
</style>
