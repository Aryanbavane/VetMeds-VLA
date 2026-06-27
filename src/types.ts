export type CowStatus = "NORMAL" | "MONITOR" | "HIGH RISK";

export interface Cow {
  id: string;
  status: CowStatus;
  movement: "Low" | "Medium" | "Normal";
  temp: number;
  lastSeen: string;
  breed: string;
  group: string;
  weight: number;
  photoUrl?: string;
  respirationRate?: number; // breaths per min
  heartRate?: number; // beats per min
}

export interface Alert {
  id: string;
  time: string;
  cowId: string;
  type: string;
  message: string;
  status: "unread" | "read";
  priority: "info" | "warning" | "danger";
}

export interface RecommendationSection {
  title: string;
  derivedFrom: string;
  points: string[];
}

export interface Recommendations {
  nutrition: RecommendationSection;
  comfort: RecommendationSection;
  herd: RecommendationSection;
  preventive: RecommendationSection;
}

export interface DiagnosticData {
  riskScore: string;
  diagnosis: string;
  confidence: string;
  recommendations: Recommendations;
  alertPriority?: "info" | "warning" | "danger";
}

export interface UserSubscription {
  active: boolean;
  tier: "Free" | "Enterprise AI Pro";
  pricePaid: number;
  subscribedAt?: string;
  expiresAt?: string;
}

export interface FarmerProfile {
  name: string;
  farmName: string;
  phoneNumber: string;
  village: string;
  district: string;
  totalLivestock: number;
  subscription: UserSubscription;
}

export interface Message {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  image?: string;
}
