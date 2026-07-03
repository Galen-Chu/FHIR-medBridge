// Seed data for the local HAPI FHIR server. Two demo patients with a
// realistic-enough clinical picture to exercise the AI chat, clinician
// summary, and CDS Hooks (allergy + interaction) flows.

export const patients = [
  {
    resourceType: "Patient",
    id: "patient-chen",
    active: true,
    name: [{ use: "official", family: "陳", given: ["建明"] }],
    gender: "male",
    birthDate: "1967-04-12",
    identifier: [{ system: "urn:medbridge:mrn", value: "1042" }],
    telecom: [{ system: "phone", value: "0912-345-678", use: "mobile" }],
    address: [{ use: "home", city: "台北市", country: "TW" }],
  },
  {
    resourceType: "Patient",
    id: "patient-lin",
    active: true,
    name: [{ use: "official", family: "林", given: ["美玉"] }],
    gender: "female",
    birthDate: "1990-09-02",
    identifier: [{ system: "urn:medbridge:mrn", value: "2087" }],
    telecom: [{ system: "phone", value: "0987-654-321", use: "mobile" }],
    address: [{ use: "home", city: "新北市", country: "TW" }],
  },
];

export const conditions = [
  {
    resourceType: "Condition",
    id: "cond-chen-htn",
    clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
    verificationStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-ver-status", code: "confirmed" }] },
    code: { coding: [{ system: "http://snomed.info/sct", code: "38341003", display: "Hypertension" }], text: "高血壓" },
    subject: { reference: "Patient/patient-chen" },
    onsetDateTime: "2018-06-15",
  },
  {
    resourceType: "Condition",
    id: "cond-chen-dm",
    clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "active" }] },
    verificationStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-ver-status", code: "confirmed" }] },
    code: { coding: [{ system: "http://snomed.info/sct", code: "44054006", display: "Type 2 diabetes mellitus" }], text: "第二型糖尿病" },
    subject: { reference: "Patient/patient-chen" },
    onsetDateTime: "2020-03-10",
  },
  {
    resourceType: "Condition",
    id: "cond-lin-sinusitis",
    clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-clinical", code: "resolved" }] },
    verificationStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/condition-ver-status", code: "confirmed" }] },
    code: { coding: [{ system: "http://snomed.info/sct", code: "36971009", display: "Sinusitis" }], text: "急性鼻竇炎" },
    subject: { reference: "Patient/patient-lin" },
    onsetDateTime: "2023-12-01",
    abatementDateTime: "2023-12-15",
  },
];

export const allergies = [
  {
    resourceType: "AllergyIntolerance",
    id: "allergy-chen-penicillin",
    clinicalStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/allergyintolerance-clinical", code: "active" }] },
    verificationStatus: { coding: [{ system: "http://terminology.hl7.org/CodeSystem/allergyintolerance-verification", code: "confirmed" }] },
    code: { coding: [{ system: "http://snomed.info/sct", code: "764146007", display: "Penicillin" }], text: "Penicillin (青黴素)" },
    patient: { reference: "Patient/patient-chen" },
    reaction: [{ manifestation: [{ text: "Rash / 皮疹" }], severity: "moderate" }],
  },
];

export const medicationRequests = [
  {
    resourceType: "MedicationRequest",
    id: "medreq-chen-metformin",
    status: "active",
    intent: "order",
    medicationCodeableConcept: { coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "6809", display: "Metformin" }], text: "Metformin 500mg" },
    subject: { reference: "Patient/patient-chen" },
    authoredOn: "2024-05-30",
    dosageInstruction: [{ text: "每日兩次，飯後服用" }],
  },
  {
    resourceType: "MedicationRequest",
    id: "medreq-chen-amlodipine",
    status: "active",
    intent: "order",
    medicationCodeableConcept: { coding: [{ system: "http://www.nlm.nih.gov/research/umls/rxnorm", code: "17767", display: "Amlodipine" }], text: "Amlodipine 5mg" },
    subject: { reference: "Patient/patient-chen" },
    authoredOn: "2024-01-15",
    dosageInstruction: [{ text: "每日一次" }],
  },
];

const vitalCoding = (code, display) => ({ coding: [{ system: "http://loinc.org", code, display }], text: display });

export const observations = [
  // Chen — trending hypertensive + elevated glucose
  { id: "obs-chen-bp-sys-1", patient: "patient-chen", code: vitalCoding("8480-6", "Systolic blood pressure"), value: 148, unit: "mmHg", date: "2026-06-28T09:00:00+08:00", category: "vital-signs" },
  { id: "obs-chen-bp-dia-1", patient: "patient-chen", code: vitalCoding("8462-4", "Diastolic blood pressure"), value: 92, unit: "mmHg", date: "2026-06-28T09:00:00+08:00", category: "vital-signs" },
  { id: "obs-chen-hr-1", patient: "patient-chen", code: vitalCoding("8867-4", "Heart rate"), value: 72, unit: "beats/min", date: "2026-06-28T09:00:00+08:00", category: "vital-signs" },
  { id: "obs-chen-temp-1", patient: "patient-chen", code: vitalCoding("8310-5", "Body temperature"), value: 36.8, unit: "Cel", date: "2026-06-28T09:00:00+08:00", category: "vital-signs" },
  { id: "obs-chen-glucose-1", patient: "patient-chen", code: vitalCoding("2339-0", "Glucose"), value: 156, unit: "mg/dL", date: "2026-06-28T09:00:00+08:00", category: "laboratory" },
  { id: "obs-chen-hba1c-1", patient: "patient-chen", code: vitalCoding("4548-4", "Hemoglobin A1c"), value: 7.8, unit: "%", date: "2026-06-20T00:00:00+08:00", category: "laboratory" },
  // Lin — normal ranges
  { id: "obs-lin-bp-sys-1", patient: "patient-lin", code: vitalCoding("8480-6", "Systolic blood pressure"), value: 116, unit: "mmHg", date: "2026-06-25T10:00:00+08:00", category: "vital-signs" },
  { id: "obs-lin-bp-dia-1", patient: "patient-lin", code: vitalCoding("8462-4", "Diastolic blood pressure"), value: 74, unit: "mmHg", date: "2026-06-25T10:00:00+08:00", category: "vital-signs" },
  { id: "obs-lin-hr-1", patient: "patient-lin", code: vitalCoding("8867-4", "Heart rate"), value: 68, unit: "beats/min", date: "2026-06-25T10:00:00+08:00", category: "vital-signs" },
];

export function buildObservationResource(o) {
  return {
    resourceType: "Observation",
    id: o.id,
    status: "final",
    category: [{ coding: [{ system: "http://terminology.hl7.org/CodeSystem/observation-category", code: o.category }] }],
    code: o.code,
    subject: { reference: `Patient/${o.patient}` },
    effectiveDateTime: o.date,
    valueQuantity: { value: o.value, unit: o.unit, system: "http://unitsofmeasure.org", code: o.unit },
  };
}

export const encounters = [
  {
    resourceType: "Encounter",
    id: "enc-chen-1",
    status: "finished",
    class: { system: "http://terminology.hl7.org/CodeSystem/v3-ActCode", code: "AMB", display: "ambulatory" },
    subject: { reference: "Patient/patient-chen" },
    period: { start: "2026-06-28T09:00:00+08:00", end: "2026-06-28T09:20:00+08:00" },
    serviceType: { text: "內分泌科門診" },
    reasonCode: [{ text: "調整降血糖藥物劑量" }],
  },
];

export function allResources() {
  return [
    ...patients,
    ...conditions,
    ...allergies,
    ...medicationRequests,
    ...observations.map(buildObservationResource),
    ...encounters,
  ];
}
