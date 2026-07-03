<template>
  <div class="cds-card" :class="card.indicator">
    <div class="row">
      <span class="badge" :class="card.indicator">{{ indicatorLabel }}</span>
      <strong>{{ card.summary }}</strong>
    </div>
    <p>{{ card.detail }}</p>
    <span class="source" v-if="card.source?.label">— {{ card.source.label }}</span>
  </div>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({ card: { type: Object, required: true } });

const indicatorLabel = computed(
  () => ({ info: "資訊", warning: "警示", critical: "危急" }[props.card.indicator] || "資訊")
);
</script>

<style scoped>
.cds-card {
  border-left: 4px solid #5fe0d0;
  background: #f0f6f5;
  border-radius: 8px;
  padding: 0.7rem 0.9rem;
  margin-bottom: 0.6rem;
}
.cds-card.warning {
  border-left-color: #e0a63c;
  background: #fdf6ea;
}
.cds-card.critical {
  border-left-color: #d64545;
  background: #fdecec;
}
.row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.3rem;
}
p {
  margin: 0;
  font-size: 0.88rem;
  color: #33443f;
}
.source {
  display: block;
  margin-top: 0.35rem;
  font-size: 0.75rem;
  color: #6b8582;
}
</style>
