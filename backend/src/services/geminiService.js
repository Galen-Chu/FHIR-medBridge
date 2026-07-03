import { GoogleGenAI } from "@google/genai";
import { config } from "../config.js";

let client = null;
function getClient() {
  if (!config.geminiApiKey) {
    throw new Error("GEMINI_API_KEY is not set. Copy backend/.env.example to backend/.env and add your key.");
  }
  if (!client) client = new GoogleGenAI({ apiKey: config.geminiApiKey });
  return client;
}

async function generate(prompt, systemInstruction) {
  const ai = getClient();
  const response = await ai.models.generateContent({
    model: config.geminiModel,
    contents: prompt,
    config: systemInstruction ? { systemInstruction } : undefined,
  });
  return response.text;
}

/** Patient-facing Q&A grounded in the patient's own FHIR data. Plain language, no jargon. */
export async function askAsPatient({ question, fhirContext }) {
  const systemInstruction = [
    "You are a friendly clinical assistant inside a patient-facing health app called MedBridge.",
    "Answer the patient's question using ONLY the FHIR data provided as context.",
    "Explain medical terms in plain, reassuring language (Traditional Chinese unless the patient writes in English).",
    "Always include a short disclaimer that this is not a diagnosis and to consult their doctor for medical decisions.",
    "If the data doesn't contain the answer, say so honestly instead of guessing.",
  ].join(" ");

  const prompt = `病患的 FHIR 資料（JSON）:\n${JSON.stringify(fhirContext, null, 2)}\n\n病患的問題: ${question}`;
  return generate(prompt, systemInstruction);
}

/** Clinician-facing summary of a patient's chart, for the EHR simulator. */
export async function summarizeForClinician({ fhirContext }) {
  const systemInstruction = [
    "You are a clinical decision support assistant embedded in a doctor-facing EHR view called MedBridge.",
    "Summarize the patient's FHIR record (conditions, observations, medications, allergies) for a busy physician.",
    "Use concise clinical language (Traditional Chinese), bullet points, and flag anything abnormal or noteworthy.",
    "This is decision support only, not a diagnosis; the physician retains full clinical judgment.",
  ].join(" ");

  const prompt = `病患的 FHIR 資料（JSON）:\n${JSON.stringify(fhirContext, null, 2)}\n\n請提供簡短的臨床摘要。`;
  return generate(prompt, systemInstruction);
}

/**
 * CDS Hooks "patient-view" support: a short risk/context card shown when a
 * clinician opens a patient's chart.
 */
export async function patientViewInsight({ fhirContext }) {
  const systemInstruction = [
    "You generate a single short insight (max 2 sentences, Traditional Chinese) for a CDS Hooks 'patient-view' card.",
    "Base it only on the given FHIR data. Focus on the single most clinically relevant thing the physician should notice right now.",
    "No preamble, no markdown, just the sentence(s).",
  ].join(" ");
  const prompt = `病患的 FHIR 資料（JSON）:\n${JSON.stringify(fhirContext, null, 2)}`;
  return generate(prompt, systemInstruction);
}

/**
 * CDS Hooks "medication-prescribe" support: checks a proposed medication
 * against the patient's allergies and existing medications.
 */
export async function medicationPrescribeCheck({ fhirContext, proposedMedication }) {
  const systemInstruction = [
    "You are a medication-safety checker for a CDS Hooks 'medication-prescribe' service.",
    "Given the patient's FHIR data (AllergyIntolerance, MedicationRequest, Condition) and a proposed new medication,",
    "identify any allergy conflicts, drug-drug interactions, or condition-based contraindications.",
    'Respond ONLY with strict JSON: {"severity": "info"|"warning"|"critical", "summary": "<Traditional Chinese, 1-2 sentences>"}.',
    'If nothing of concern is found, respond {"severity": "info", "summary": "未發現已知的過敏或交互作用風險。"}.',
  ].join(" ");
  const prompt = `病患的 FHIR 資料（JSON）:\n${JSON.stringify(fhirContext, null, 2)}\n\n擬開立藥物: ${proposedMedication}`;

  const raw = await generate(prompt, systemInstruction);
  try {
    const cleaned = raw.trim().replace(/^```json\s*|```$/g, "");
    return JSON.parse(cleaned);
  } catch {
    return { severity: "info", summary: raw.trim() };
  }
}
