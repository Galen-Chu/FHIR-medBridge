import axios from "axios";
import { config } from "../config.js";

const client = axios.create({
  baseURL: config.fhirBaseUrl,
  headers: { "Content-Type": "application/fhir+json", Accept: "application/fhir+json" },
});

function bundleEntries(bundle) {
  return (bundle?.entry || []).map((e) => e.resource).filter(Boolean);
}

export const fhirClient = {
  /** Raw passthrough for arbitrary FHIR search, e.g. search("Patient", { name: "Chen" }) */
  async search(resourceType, params = {}) {
    const { data } = await client.get(`/${resourceType}`, { params });
    return bundleEntries(data);
  },

  async read(resourceType, id) {
    const { data } = await client.get(`/${resourceType}/${id}`);
    return data;
  },

  /** $everything operation: pulls the full patient compartment in one call */
  async patientEverything(id) {
    const { data } = await client.get(`/Patient/${id}/$everything`);
    return bundleEntries(data);
  },

  async create(resourceType, resource) {
    const { data } = await client.post(`/${resourceType}`, resource);
    return data;
  },

  async transaction(bundle) {
    const { data } = await client.post("/", bundle);
    return data;
  },

  async capabilities() {
    const { data } = await client.get("/metadata");
    return data;
  },
};
