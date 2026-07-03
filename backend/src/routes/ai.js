import { Router } from "express";
import { fhirClient } from "../services/fhirClient.js";
import { summarize } from "./fhir.js";
import { askAsPatient, summarizeForClinician } from "../services/geminiService.js";

export const aiRouter = Router();

async function loadContext(patientId) {
  const resources = await fhirClient.patientEverything(patientId);
  return summarize(resources);
}

// POST /api/ai/ask  { patientId, question }  -> patient-facing plain-language answer
aiRouter.post("/ask", async (req, res) => {
  const { patientId, question } = req.body || {};
  if (!patientId || !question) {
    return res.status(400).json({ error: "patientId and question are required" });
  }
  try {
    const fhirContext = await loadContext(patientId);
    const answer = await askAsPatient({ question, fhirContext });
    res.json({ answer });
  } catch (err) {
    res.status(502).json({ error: "ai_request_failed", detail: err.message });
  }
});

// POST /api/ai/summarize  { patientId }  -> clinician-facing chart summary
aiRouter.post("/summarize", async (req, res) => {
  const { patientId } = req.body || {};
  if (!patientId) return res.status(400).json({ error: "patientId is required" });
  try {
    const fhirContext = await loadContext(patientId);
    const summary = await summarizeForClinician({ fhirContext });
    res.json({ summary });
  } catch (err) {
    res.status(502).json({ error: "ai_request_failed", detail: err.message });
  }
});
