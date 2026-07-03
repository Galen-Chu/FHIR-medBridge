<template>
  <div class="page">
    <div v-if="!patientId" class="card login">
      <h2>選擇示範病患身分登入</h2>
      <p>此為模擬病人 App，無真實登入系統；請選擇一位示範病患來體驗。</p>
      <div class="options">
        <button @click="loginAs('patient-chen')">陳建明（男，1967 年生）</button>
        <button @click="loginAs('patient-lin')">林美玉（女，1990 年生）</button>
      </div>
    </div>

    <template v-else-if="summary">
      <div class="header-row">
        <div>
          <h1>您好，{{ patientName }}</h1>
          <p class="sub">這是您的健康紀錄總覽，資料來自 FHIR 伺服器。</p>
        </div>
        <button class="secondary" @click="logout">切換身分</button>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <h3>生命徵象 · 最新</h3>
          <VitalsGrid :observations="summary.observations" />
        </div>
        <div class="card">
          <h3>我的病史</h3>
          <ConditionList :conditions="summary.conditions" />
          <h3 class="mt">用藥中</h3>
          <MedicationList :medications="summary.medicationRequests" />
        </div>
      </div>

      <div class="card mt">
        <h3>問問 AI 助理</h3>
        <AIChat :patient-id="patientId" />
      </div>
    </template>

    <p v-else-if="error" class="card error">{{ error }}</p>
    <p v-else class="card">載入中…</p>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { fetchPatientSummary } from "../api/client";
import VitalsGrid from "../components/VitalsGrid.vue";
import ConditionList from "../components/ConditionList.vue";
import MedicationList from "../components/MedicationList.vue";
import AIChat from "../components/AIChat.vue";

const patientId = ref(sessionStorage.getItem("medbridge.patientId") || "");
const summary = ref(null);
const error = ref("");

const patientName = computed(() => {
  const name = summary.value?.patient?.name?.[0];
  if (!name) return "";
  return `${name.family}${(name.given || []).join("")}`;
});

async function load() {
  if (!patientId.value) return;
  summary.value = null;
  error.value = "";
  try {
    summary.value = await fetchPatientSummary(patientId.value);
  } catch (err) {
    error.value = err.response?.data?.detail || "無法載入病患資料，請確認後端與 FHIR 伺服器已啟動。";
  }
}

function loginAs(id) {
  patientId.value = id;
  sessionStorage.setItem("medbridge.patientId", id);
}

function logout() {
  patientId.value = "";
  summary.value = null;
  sessionStorage.removeItem("medbridge.patientId");
}

watch(patientId, load, { immediate: true });
</script>

<style scoped>
.login .options {
  display: flex;
  gap: 0.7rem;
  margin-top: 0.8rem;
}
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
}
.sub {
  color: #4a615e;
}
.mt {
  margin-top: 1.2rem;
}
.error {
  color: #a11d1d;
}
</style>
