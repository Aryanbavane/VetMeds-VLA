import { Cow, Alert, DiagnosticData } from "./types";

export const INITIAL_COWS: Cow[] = [];

export const INITIAL_ALERTS: Alert[] = [];

export const INITIAL_DIAGNOSTICS: DiagnosticData = {
  riskScore: "NORMAL",
  diagnosis: "System initialized. No symptoms or distress logged yet.",
  confidence: "100%",
  recommendations: {
    nutrition: {
      title: "1. FEEDING & NUTRITION",
      derivedFrom: "No parameters checked yet",
      points: [
        "Provide standard mineral licks and dry fodder.",
        "Ensure drinkingers are clean and active.",
      ]
    },
    comfort: {
      title: "2. ENVIRONMENT & COMFORT",
      derivedFrom: "No parameters checked yet",
      points: [
        "Maintain standard shed dry bedding.",
        "Check cross-ventilation system status.",
      ]
    },
    herd: {
      title: "3. HERD MANAGEMENT",
      derivedFrom: "No parameters checked yet",
      points: [
        "Track individual animal entries in the Animals tab.",
        "Monitor temperature sensor links.",
      ]
    },
    preventive: {
      title: "4. PREVENTIVE VET ACTIONS",
      derivedFrom: "No parameters checked yet",
      points: [
        "Upload real animal images to associate visual logs.",
        "Activate camera stream mode to check live health indicators.",
      ]
    }
  },
  alertPriority: "info"
};

export const MOCK_CHIPS_SYMPTOMS = [
  "Cow standing still with high respiratory panting",
  "Refusing fodder intake and lying down separated from herd",
  "Sudden temperature spikes in Enclosure bulls",
  "Lactating heifer shows signs of swollen udder and uneven walk",
  "Lethargic behavior and low feeding activity score"
];

