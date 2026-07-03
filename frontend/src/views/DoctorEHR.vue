<template>
  <div class="page ehr">
    <div class="layout">
      <aside class="card patient-list">
        <h3>病患名單</h3>
        <input v-model="search" placeholder="搜尋姓名…" @keyup.enter="loadPatients" />
        <ul>
          <li
            v-for="p in filteredPatients"
            :key="p.id"
            :class="{ active: p.id === selectedId }"
            @click="select(p.id)"
          >
            {{ displayName(p) }}
            <span class="mrn">{{ mrn(p) }}</span>
          </li>
          <li v-if="!filteredPatients.length" class="empty">無符合的病患。</li>
        </ul>
      </aside>

      <section class="chart" v-if="summary">
        <div class="header-row">
          <div>
            <h1>{{ patientName }}</h1>
            <p class="sub">{{ demographics }}</p>
          </div>
        </div>

        <div v-if="patientViewCards.length" class="cds-inline">
          <CDSCard v-for="(c, i) in patientViewCards" :key="i" :card="c" />
        </div>

        <div class="grid grid-2">
          <div class="card">
            <h3>生命徵象 · 最新</h3>
            <VitalsGrid :observations="summary.observations" />
          </div>
          <div class="card">
            <h3>病史 / 過敏 / 用藥</h3>
            <ConditionList :conditions="summary.conditions" />
            <h4 class="mt">過敏史</h4>
            <ul class="allergies">
              <li v-for="a in summary.allergies" :key="a.id">{{ a.code?.text }}</li>
              <li v-if="!summary.allergies.length" class="empty">無已知過敏。</li>
            </ul>
            <h4 class="mt">用藥中</h4>
            <MedicationList :medications="summary.medicationRequests" />
          </div>
        </div>

        <div class="card mt">
          <h3>跨院就醫時間軸</h3>
          <Timeline :encounters="summary.encounters" :observations="summary.observations" />
        </div>

        <div class="card mt">
          <div class="row-between">
            <h3>AI 病歷摘要</h3>
            <button @click="runSummary" :disabled="summaryLoading">
              {{ summaryLoading ? "分析中…" : "產生摘要" }}
            </button>
          </div>
          <p v-if="clinicalSummary" class="summary-text">{{ clinicalSummary }}</p>
        </div>

        <div class="card mt">
          <h3>開立新處方（CDS Hooks 安全檢查）</h3>
          <PrescribeForm :patient-id="selectedId" />
        </div>
      </section>

      <section v-else class="card chart-empty">
        <p>{{ error || "請從左側選擇一位病患以查看病歷。" }}</p>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { fetchPatients, fetchPatientSummary, summarizeForClinician, fetchPatientViewCards } from "../api/client";
import VitalsGrid from "../components/VitalsGrid.vue";
import ConditionList from "../components/ConditionList.vue";
import MedicationList from "../components/MedicationList.vue";
import Timeline from "../components/Timeline.vue";
import CDSCard from "../components/CDSCard.vue";
import PrescribeForm from "../components/PrescribeForm.vue";

const patients = ref([]);
const search = ref("");
const selectedId = ref("");
const summary = ref(null);
const patientViewCards = ref([]);
const clinicalSummary = ref("");
const summaryLoading = ref(false);
const error = ref("");

const filteredPatients = computed(() => {
  if (!search.value.trim()) return patients.value;
  return patients.value.filter((p) => displayName(p).includes(search.value.trim()));
});

const patientName = computed(() => (summary.value?.patient ? displayName(summary.value.patient) : ""));
const demographics = computed(() => {
  const p = summary.value?.patient;
  if (!p) return "";
  const genderLabel = { male: "男", female: "女" }[p.gender] || p.gender;
  return `${mrn(p)} · ${genderLabel} · 生日 ${p.birthDate}`;
});

function displayName(p) {
  const name = p.name?.[0];
  if (!name) return p.id;
  return `${name.family}${(name.given || []).join("")}`;
}
function mrn(p) {
  return p.identifier?.[0]?.value ? `MRN ${p.identifier[0].value}` : p.id;
}

async function loadPatients() {
  try {
    patients.value = await fetchPatients();
  } catch (err) {
    error.value = err.response?.data?.detail || "無法連線至 FHIR 伺服器。";
  }
}

async function select(id) {
  selectedId.value = id;
  summary.value = null;
  clinicalSummary.value = "";
  patientViewCards.value = [];
  error.value = "";
  try {
    summary.value = await fetchPatientSummary(id);
    patientViewCards.value = await fetchPatientViewCards(id);
  } catch (err) {
    error.value = err.response?.data?.detail || "載入病患資料失敗。";
  }
}

async function runSummary() {
  summaryLoading.value = true;
  try {
    clinicalSummary.value = await summarizeForClinician(selectedId.value);
  } catch (err) {
    clinicalSummary.value = err.response?.data?.detail || "AI 摘要暫時無法產生。";
  } finally {
    summaryLoading.value = false;
  }
}

onMounted(loadPatients);
</script>

<style scoped>
.layout {
  display: grid;
  grid-template-columns: 260px 1fr;
  gap: 1.2rem;
  align-items: start;
}
.patient-list input {
  width: 100%;
  margin: 0.6rem 0;
}
.patient-list ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.patient-list li {
  padding: 0.5rem 0.6rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  display: flex;
  flex-direction: column;
}
.patient-list li:hover {
  background: #eef4f3;
}
.patient-list li.active {
  background: #0a3a38;
  color: #fff;
}
.patient-list .mrn {
  font-size: 0.75rem;
  color: #6b8582;
}
.patient-list li.active .mrn {
  color: #b9d8d4;
}
.header-row {
  margin-bottom: 0.8rem;
}
.sub {
  color: #4a615e;
}
.mt {
  margin-top: 1.1rem;
}
.allergies {
  margin: 0;
  padding-left: 1.1rem;
}
.cds-inline {
  margin-bottom: 1rem;
}
.row-between {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.summary-text {
  white-space: pre-wrap;
  font-size: 0.92rem;
  line-height: 1.6;
  margin-top: 0.8rem;
}
.chart-empty {
  color: #6b8582;
}
.empty {
  color: #6b8582;
  font-size: 0.85rem;
}
</style>
