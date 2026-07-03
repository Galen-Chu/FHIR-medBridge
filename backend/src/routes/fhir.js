import { Router } from "express";
import { fhirClient } from "../services/fhirClient.js";

export const fhirRouter = Router();

/** Simplify a patient compartment ($everything) into flat, frontend-friendly groups. */
function summarize(resources) {
  const byType = (type) => resources.filter((r) => r.resourceType === type);
  const patient = byType("Patient")[0] || null;
  return {
    patient,
    conditions: byType("Condition"),
    observations: byType("Observation").sort(
      (a, b) => new Date(b.effectiveDateTime || 0) - new Date(a.effectiveDateTime || 0)
    ),
    medicationRequests: byType("MedicationRequest"),
    allergies: byType("AllergyIntolerance"),
    encounters: byType("Encounter").sort(
      (a, b) => new Date(b.period?.start || 0) - new Date(a.period?.start || 0)
    ),
  };
}

// GET /api/fhir/patients?name=Chen
fhirRouter.get("/patients", async (req, res) => {
  try {
    const params = {};
    if (req.query.name) params.name = req.query.name;
    const patients = await fhirClient.search("Patient", params);
    res.json(patients);
  } catch (err) {
    res.status(502).json({ error: "fhir_search_failed", detail: err.response?.data || err.message });
  }
});

// GET /api/fhir/patients/:id/summary — everything the UIs need in one call
fhirRouter.get("/patients/:id/summary", async (req, res) => {
  try {
    const resources = await fhirClient.patientEverything(req.params.id);
    res.json(summarize(resources));
  } catch (err) {
    res.status(502).json({ error: "fhir_everything_failed", detail: err.response?.data || err.message });
  }
});

export { summarize };
