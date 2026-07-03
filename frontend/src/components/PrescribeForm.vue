<template>
  <div class="prescribe">
    <form @submit.prevent="check">
      <select v-model="selected">
        <option disabled value="">選擇擬開立藥物…</option>
        <option v-for="med in candidateMeds" :key="med" :value="med">{{ med }}</option>
      </select>
      <button type="submit" :disabled="!selected || loading">
        {{ loading ? "檢查中…" : "開立並檢查安全性 (CDS Hook)" }}
      </button>
    </form>
    <div v-if="cards.length" class="results">
      <CDSCard v-for="(c, i) in cards" :key="i" :card="c" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import CDSCard from "./CDSCard.vue";
import { checkMedication } from "../api/client";

const props = defineProps({ patientId: { type: String, required: true } });

const candidateMeds = [
  "Amoxicillin 500mg (含 Penicillin 成分)",
  "Ibuprofen 400mg",
  "Glipizide 5mg",
  "Lisinopril 10mg",
];

const selected = ref("");
const loading = ref(false);
const cards = ref([]);

async function check() {
  if (!selected.value) return;
  loading.value = true;
  cards.value = [];
  try {
    cards.value = await checkMedication(props.patientId, selected.value);
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.prescribe form {
  display: flex;
  gap: 0.6rem;
  margin-bottom: 0.9rem;
}
select {
  flex: 1;
}
</style>
