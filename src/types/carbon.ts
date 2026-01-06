
export interface CarbonCredit {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  price: number;
  category: string;
  location: string;
  method: string;
  amount: number;
  available: number;
  issueDate: string;
  certifier: string;
  conservation: string;
  verificationUri?: string;
  projectDeveloper?: string;
  sdgs?: string[]; // Sustainable Development Goals
  vintage?: string;
  additionalInfo?: Record<string, string>;
}

export interface PurchasedCredit extends CarbonCredit {
  quantity: number;
  purchaseDate: string;
  status: "Active" | "Retired";
  creditId: string;
  retirementDate?: string;
  retirementTxId?: string;
  beneficiary?: string;  // Who the retirement benefits
  retirementReason?: string;
}

export interface CarbonMarketStats {
  totalCreditsIssued: number;
  totalCreditsRetired: number;
  averagePrice: number;
  popularCategories: {
    category: string;
    percentage: number;
  }[];
  weeklyTradingVolume: number;
  priceChange: {
    day: number;
    week: number;
    month: number;
  };
}

export interface ProjectDeveloper {
  id: string;
  name: string;
  description: string;
  website: string;
  logoUrl: string;
  verifiedStatus: boolean;
  totalProjects: number;
  totalCreditsIssued: number;
}
