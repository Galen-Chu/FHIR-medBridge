<template>
  <ul class="meds">
    <li v-for="m in medications" :key="m.id">
      <span class="name">{{ m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display }}</span>
      <span class="dosage">{{ m.dosageInstruction?.[0]?.text }}</span>
    </li>
    <li v-if="!medications.length" class="empty">目前無用藥紀錄。</li>
  </ul>
</template>

<script setup>
defineProps({ medications: { type: Array, default: () => [] } });
</script>

<style scoped>
.meds {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.meds li {
  display: flex;
  justify-content: space-between;
  font-size: 0.92rem;
}
.dosage {
  color: #4a615e;
  font-size: 0.85rem;
}
.empty {
  color: #6b8582;
  font-size: 0.9rem;
}
</style>
