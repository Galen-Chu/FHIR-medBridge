import { Router } from "express";
import { fhirClient } from "../services/fhirClient.js";
import { summarize } from "./fhir.js";
import { patientViewInsight, medicationPrescribeCheck } from "../services/geminiService.js";

// A minimal CDS Hooks (https://cds-hooks.org) service: discovery + two hooks.
// The Vue "EHR simulator" calls these the same way a real EHR would when a
// clinician opens a chart or drafts a prescription.
export const cdsRouter = Router();

cdsRouter.get("/cds-services", (req, res) => {
  res.json({
    services: [
      {
        hook: "patient-view",
        id: "medbridge-patient-view",
        title: "MedBridge AI Chart Insight",
        description: "AI-generated one-line insight when a clinician opens a patient's chart.",
      },
      {
        hook: "medication-prescribe",
        id: "medbridge-medication-check",
        title: "MedBridge Medication Safety Check",
        description: "Checks a proposed medication against allergies, interactions, and conditions.",
      },
    ],
  });
});

async function loadContext(patientId) {
  const resources = await fhirClient.patientEverything(patientId);
  return summarize(resources);
}

cdsRouter.post("/cds-services/medbridge-patient-view", async (req, res) => {
  const patientId = req.body?.context?.patientId;
  if (!patientId) return res.status(400).json({ error: "context.patientId is required" });
  try {
    const fhirContext = await loadContext(patientId);
    const insight = await patientViewInsight({ fhirContext });
    res.json({
      cards: [
        {
          summary: "AI 病歷洞察",
          indicator: "info",
          detail: insight,
          source: { label: "MedBridge AI (Gemini)" },
        },
      ],
    });
  } catch (err) {
    res.status(502).json({ error: "cds_hook_failed", detail: err.message });
  }
});

cdsRouter.post("/cds-services/medbridge-medication-check", async (req, res) => {
  const patientId = req.body?.context?.patientId;
  const proposedMedication = req.body?.context?.medicationText;
  if (!patientId || !proposedMedication) {
    return res.status(400).json({ error: "context.patientId and context.medicationText are required" });
  }
  try {
    const fhirContext = await loadContext(patientId);
    const { severity, summary } = await medicationPrescribeCheck({ fhirContext, proposedMedication });
    res.json({
      cards: [
        {
          summary: `藥物安全檢查：${proposedMedication}`,
          indicator: ["info", "warning", "critical"].includes(severity) ? severity : "info",
          detail: summary,
          source: { label: "MedBridge AI (Gemini)" },
        },
      ],
    });
  } catch (err) {
    res.status(502).json({ error: "cds_hook_failed", detail: err.message });
  }
});
