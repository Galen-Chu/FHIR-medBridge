import { createRouter, createWebHistory } from "vue-router";
import Landing from "../views/Landing.vue";
import PatientApp from "../views/PatientApp.vue";
import DoctorEHR from "../views/DoctorEHR.vue";

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "landing", component: Landing },
    { path: "/patient", name: "patient-app", component: PatientApp },
    { path: "/doctor", name: "doctor-ehr", component: DoctorEHR },
  ],
});
