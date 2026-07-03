import axios from "axios";

const baseURL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const api = axios.create({ baseURL });

export async function fetchPatients() {
  const { data } = await api.get("/api/fhir/patients");
  return data;
}

export async function fetchPatientSummary(patientId) {
  const { data } = await api.get(`/api/fhir/patients/${patientId}/summary`);
  return data;
}

export async function askAi(patientId, question) {
  const { data } = await api.post("/api/ai/ask", { patientId, question });
  return data.answer;
}

export async function summarizeForClinician(patientId) {
  const { data } = await api.post("/api/ai/summarize", { patientId });
  return data.summary;
}

export async function fetchPatientViewCards(patientId) {
  const { data } = await api.post("/cds-services/medbridge-patient-view", {
    hook: "patient-view",
    hookInstance: crypto.randomUUID(),
    context: { patientId },
  });
  return data.cards || [];
}

export async function checkMedication(patientId, medicationText) {
  const { data } = await api.post("/cds-services/medbridge-medication-check", {
    hook: "medication-prescribe",
    hookInstance: crypto.randomUUID(),
    context: { patientId, medicationText },
  });
  return data.cards || [];
}
