// Loads the sample patients/observations/conditions/medications/allergies
// into the HAPI FHIR server as a single transaction Bundle (PUT-by-id, so
// it's safe to re-run).
import { fhirClient } from "../src/services/fhirClient.js";
import { allResources } from "../src/data/sampleData.js";

async function main() {
  const resources = allResources();
  const bundle = {
    resourceType: "Bundle",
    type: "transaction",
    entry: resources.map((resource) => ({
      resource,
      request: { method: "PUT", url: `${resource.resourceType}/${resource.id}` },
    })),
  };

  console.log(`Seeding ${resources.length} resources into the FHIR server...`);
  await fhirClient.transaction(bundle);
  console.log("Done. Try: GET /Patient?_pretty=true on your FHIR server.");
}

main().catch((err) => {
  console.error("Seed failed:", err.response?.data || err.message);
  process.exit(1);
});
