export interface CropWithFarmer {
  id: string;
  farmerId: string;
  name: string;
  category: string;
  variety?: string;
  quantity: string;
  unit: string;
  pricePerUnit: string;
  grade?: string;
  description?: string;
  images?: string[];
  harvestDate?: Date;
  expiryDate?: Date;
  isOrganic: boolean;
  isAvailable: boolean;
  location?: string;
  qualityMetrics?: any;
  createdAt?: Date;
  farmer: {
    id: string;
    fullName: string;
    rating: string;
    location?: string;
  } | null;
}

export interface DemandPrediction {
  trend: "up" | "down" | "stable";
  percentage: number;
  timeframe: string;
  factors?: string[];
}

export interface PricingSuggestion {
  currentPrice: number;
  marketPrice: number;
  suggestion: "optimal" | "wait" | "sell_now";
  change: number;
  waitDays?: number;
  recommendation: string;
}

export interface CropGrading {
  grade: string;
  score: number;
  metrics: {
    size: string;
    color: string;
    blemishes: string;
  };
  recommendations: string[];
}

export interface GovernmentScheme {
  id: string;
  name: string;
  description: string;
  benefits: string;
  eligibilityCriteria: any;
  applicationDeadline?: string;
  category: string;
  targetGroup?: string;
  applicationUrl?: string;
  isActive: boolean;
  status?: "eligible" | "pending" | "new";
}
