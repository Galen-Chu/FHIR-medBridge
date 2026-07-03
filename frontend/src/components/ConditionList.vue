<template>
  <ul class="conditions">
    <li v-for="c in conditions" :key="c.id">
      <span class="name">{{ c.code?.text || c.code?.coding?.[0]?.display }}</span>
      <span class="badge" :class="{ warning: status(c) === 'active' }">{{ status(c) === 'active' ? '追蹤中' : '已緩解' }}</span>
    </li>
    <li v-if="!conditions.length" class="empty">尚無病史紀錄。</li>
  </ul>
</template>

<script setup>
defineProps({ conditions: { type: Array, default: () => [] } });
function status(c) {
  return c.clinicalStatus?.coding?.[0]?.code;
}
</script>

<style scoped>
.conditions {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}
.conditions li {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.name {
  font-size: 0.92rem;
}
.empty {
  color: #6b8582;
  font-size: 0.9rem;
}
</style>
