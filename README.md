# MedBridge 醫橋 — AI-Assisted FHIR Clinical Platform

A working implementation of the MedBridge product speculation: a HL7 FHIR R4
clinical data platform with an AI layer (Google Gemini) for patient-facing
plain-language Q&A and doctor-facing clinical decision support (CDS Hooks).

```
前端 (Client)   Vue.js — 病人 App + 醫師 EHR 模擬器
後端 (Server)   Node.js/Express — FHIR API 閘道 + AI 邏輯 + CDS Hooks 服務
外部服務        Google Gemini（AI 大腦）、HAPI FHIR（資料庫）
```

## Project Structure

```
FHIR-medBridge/
├── backend/                 Node.js/Express API
│   ├── src/
│   │   ├── server.js        App entrypoint
│   │   ├── config.js        Env-driven config
│   │   ├── routes/
│   │   │   ├── fhir.js      Proxies/aggregates the HAPI FHIR server
│   │   │   ├── ai.js        Gemini-powered patient chat + clinician summary
│   │   │   └── cds.js       CDS Hooks service (discovery + 2 hooks)
│   │   ├── services/
│   │   │   ├── fhirClient.js   Thin axios client for HAPI FHIR
│   │   │   └── geminiService.js Gemini prompt/response wrappers
│   │   └── data/sampleData.js  Demo patients/observations/conditions/etc.
│   └── scripts/seed.js      Loads sampleData.js into the FHIR server
├── frontend/                 Vue 3 + Vite SPA
│   └── src/
│       ├── views/
│       │   ├── Landing.vue      Role picker
│       │   ├── PatientApp.vue   Patient dashboard + AI chat
│       │   └── DoctorEHR.vue    EHR chart view + CDS Hooks demo
│       └── components/       VitalsGrid, ConditionList, Timeline, AIChat, CDSCard, PrescribeForm...
├── docker-compose.yml         Local HAPI FHIR + Postgres
└── legacy-static-demo/        The original standalone HTML/JS learning demo (kept for reference)
```

## Architecture

```
Vue Patient App ──┐
                   ├──► Express API ──► HAPI FHIR (data)
Vue Doctor EHR ────┘         │
                              └──► Google Gemini (AI reasoning)
```

- **FHIR API gateway**: `GET /api/fhir/patients`, `GET /api/fhir/patients/:id/summary`
  (built on the FHIR `$everything` operation) give the frontend simplified,
  pre-aggregated views of a patient's compartment. `GET /api/health` reports
  service status.
- **AI logic**: `POST /api/ai/ask` answers a patient's question in plain
  language, grounded only in their own FHIR data. `POST /api/ai/summarize`
  produces a clinician-facing chart summary.
- **CDS Hooks** (https://cds-hooks.hl7.org): `GET /cds-services` is a standard
  discovery document; `POST /cds-services/medbridge-patient-view` returns an
  AI insight card when a chart is opened; `POST /cds-services/medbridge-medication-check`
  checks a proposed prescription against the patient's allergies/medications/
  conditions and returns an `info`/`warning`/`critical` card — the same
  pattern a real EHR would use to call an external CDS service.

## Prerequisites

- Node.js 20+
- Docker (for the local HAPI FHIR server) — or point `FHIR_BASE_URL` at any
  FHIR R4 server you already have (e.g. `https://hapi.fhir.org/baseR4` for a
  quick, non-persistent try)
- A Google Gemini API key from https://aistudio.google.com/apikey

## Setup

### 1. Start the FHIR server

```bash
docker compose up -d
# HAPI FHIR will be available at http://localhost:8080/fhir (takes ~30-60s to boot)
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env and set GEMINI_API_KEY
npm install
npm run seed   # loads the two demo patients (陳建明 / 林美玉) into HAPI FHIR
npm run dev    # http://localhost:3000
```

### 3. Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev    # http://localhost:5173
```

Open http://localhost:5173, pick **病人 App** to try the patient chat, or
**醫師 EHR 模擬器** to browse a patient chart, generate an AI summary, and
trigger the CDS Hooks medication-safety check.

## Notes

- This is a development scaffold: there is no authentication. `PatientApp.vue`
  lets you pick which demo patient you "are"; a real deployment would gate
  this behind SMART on FHIR / OAuth2.
- All AI responses include a disclaimer and are explicitly framed as decision
  support, not a diagnosis — the physician/patient always retains judgment.
- `legacy-static-demo/` is the original single-file HTML/JS FHIR learning
  project this repo started from; it's untouched and still opens directly in
  a browser.
