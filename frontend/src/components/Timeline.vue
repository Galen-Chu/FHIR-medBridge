<template>
  <ul class="timeline">
    <li v-for="item in items" :key="item.id">
      <div class="dot"></div>
      <div class="body">
        <div class="row">
          <strong>{{ item.title }}</strong>
          <time>{{ formatDate(item.date) }}</time>
        </div>
        <p v-if="item.detail">{{ item.detail }}</p>
      </div>
    </li>
    <li v-if="!items.length" class="empty">尚無就醫紀錄。</li>
  </ul>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  encounters: { type: Array, default: () => [] },
  observations: { type: Array, default: () => [] },
});

const items = computed(() => {
  const encounterItems = props.encounters.map((e) => ({
    id: e.id,
    date: e.period?.start,
    title: e.serviceType?.text || "門診就醫",
    detail: e.reasonCode?.[0]?.text,
  }));
  const labItems = props.observations
    .filter((o) => o.category?.[0]?.coding?.[0]?.code === "laboratory")
    .map((o) => ({
      id: o.id,
      date: o.effectiveDateTime,
      title: `檢驗報告 · ${o.code?.text || o.code?.coding?.[0]?.display}`,
      detail: `${o.valueQuantity?.value} ${o.valueQuantity?.unit || ""}`,
    }));
  return [...encounterItems, ...labItems].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
});

function formatDate(d) {
  if (!d) return "";
  return new Date(d).toLocaleDateString("zh-TW", { year: "numeric", month: "2-digit", day: "2-digit" });
}
</script>

<style scoped>
.timeline {
  list-style: none;
  margin: 0;
  padding: 0;
}
.timeline li {
  display: flex;
  gap: 0.8rem;
  padding-bottom: 1.1rem;
  position: relative;
}
.timeline li:not(:last-child)::before {
  content: "";
  position: absolute;
  left: 4px;
  top: 14px;
  bottom: -4px;
  width: 2px;
  background: #d7e5e3;
}
.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #5fe0d0;
  margin-top: 4px;
  flex-shrink: 0;
}
.row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  font-size: 0.92rem;
}
time {
  color: #6b8582;
  font-size: 0.8rem;
  white-space: nowrap;
}
p {
  margin: 0.2rem 0 0;
  color: #4a615e;
  font-size: 0.85rem;
}
.empty {
  color: #6b8582;
  font-size: 0.9rem;
}
</style>
