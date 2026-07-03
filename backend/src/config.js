import "dotenv/config";

export const config = {
  port: process.env.PORT || 3000,
  fhirBaseUrl: process.env.FHIR_BASE_URL || "http://localhost:8080/fhir",
  geminiApiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
};
