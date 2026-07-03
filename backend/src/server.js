import express from "express";
import cors from "cors";
import { config } from "./config.js";
import { fhirRouter } from "./routes/fhir.js";
import { aiRouter } from "./routes/ai.js";
import { cdsRouter } from "./routes/cds.js";

const app = express();

app.use(cors({ origin: config.corsOrigin }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", fhirBaseUrl: config.fhirBaseUrl });
});

app.use("/api/fhir", fhirRouter);
app.use("/api/ai", aiRouter);
// CDS Hooks services are conventionally served at a stable, non-/api root.
app.use("/", cdsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "internal_error", detail: err.message });
});

app.listen(config.port, () => {
  console.log(`MedBridge backend listening on http://localhost:${config.port}`);
  console.log(`  -> FHIR server: ${config.fhirBaseUrl}`);
  console.log(`  -> CDS Hooks discovery: http://localhost:${config.port}/cds-services`);
});
