
import { useState, useEffect } from 'react';
import { CarbonCredit, PurchasedCredit } from '@/types/carbon';

// Mock data for carbon credits
const mockCarbonCredits: CarbonCredit[] = [
  {
    id: "cr001",
    name: "Amazon Rainforest Conservation",
    description: "This project focuses on conserving the Amazon rainforest by preventing deforestation and promoting sustainable land use practices. The carbon credits generated from this project support local communities while protecting one of the planet's most crucial ecosystems.",
    imageUrl: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?q=80&w=800&auto=format&fit=crop",
    price: 12.50,
    category: "Forestry",
    location: "Brazil",
    method: "Avoided Deforestation",
    amount: 5000,
    available: 3200,
    issueDate: "2023-07-15",
    certifier: "Verra VCS",
    conservation: "50,000 hectares"
  },
  {
    id: "cr002",
    name: "Solar Farm Development",
    description: "A large-scale solar farm project that displaces fossil fuel electricity generation. This project helps reduce greenhouse gas emissions while providing clean energy to thousands of homes in the region.",
    imageUrl: "https://images.unsplash.com/photo-1509391366360-2e959784a276?q=80&w=800&auto=format&fit=crop",
    price: 9.75,
    category: "Renewable Energy",
    location: "India",
    method: "Solar Power",
    amount: 8000,
    available: 6500,
    issueDate: "2023-09-22",
    certifier: "Gold Standard",
    conservation: "Clean energy for 15,000 homes"
  },
  {
    id: "cr003",
    name: "Mangrove Restoration",
    description: "This project focuses on restoring mangrove ecosystems along coastal areas. Mangroves are crucial carbon sinks and provide essential habitat for marine life while protecting coastal communities from storms and erosion.",
    imageUrl: "https://images.unsplash.com/photo-1596865249308-2472dc5807d7?q=80&w=800&auto=format&fit=crop",
    price: 14.30,
    category: "Blue Carbon",
    location: "Indonesia",
    method: "Ecosystem Restoration",
    amount: 3000,
    available: 2100,
    issueDate: "2023-05-10",
    certifier: "Plan Vivo",
    conservation: "2,500 hectares of coastline"
  },
  {
    id: "cr004",
    name: "Wind Farm Project",
    description: "A collection of wind turbines that generate clean, renewable electricity. This project reduces reliance on fossil fuels and avoids greenhouse gas emissions from conventional electricity sources.",
    imageUrl: "https://images.unsplash.com/photo-1466611653911-95081537e5b7?q=80&w=800&auto=format&fit=crop",
    price: 8.25,
    category: "Renewable Energy",
    location: "United States",
    method: "Wind Power",
    amount: 10000,
    available: 7800,
    issueDate: "2023-10-05",
    certifier: "American Carbon Registry",
    conservation: "Equivalent to powering 20,000 homes"
  },
  {
    id: "cr005",
    name: "Reforestation Initiative",
    description: "This project involves planting native tree species in previously deforested areas. The reforestation helps sequester carbon dioxide, restore wildlife habitat, and prevent soil erosion.",
    imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?q=80&w=800&auto=format&fit=crop",
    price: 11.80,
    category: "Forestry",
    location: "Kenya",
    method: "Reforestation",
    amount: 4500,
    available: 3800,
    issueDate: "2023-03-18",
    certifier: "Verra VCS",
    conservation: "1 million trees planted"
  },
  {
    id: "cr006",
    name: "Methane Capture from Landfill",
    description: "This project captures methane gas emissions from landfills and converts them into electricity. Methane is a potent greenhouse gas, and capturing it significantly reduces the climate impact of waste disposal.",
    imageUrl: "https://images.unsplash.com/photo-1620739169058-20fcab0984a1?q=80&w=800&auto=format&fit=crop",
    price: 7.90,
    category: "Waste Management",
    location: "Australia",
    method: "Methane Capture",
    amount: 6000,
    available: 4200,
    issueDate: "2023-08-30",
    certifier: "Climate Action Reserve",
    conservation: "Equivalent to removing 30,000 cars from the road"
  }
];

// Mock data for purchased credits
const mockPurchasedCredits: PurchasedCredit[] = [
  {
    ...mockCarbonCredits[0],
    id: "p001",
    creditId: "cr001",
    quantity: 50,
    purchaseDate: "2023-11-15",
    status: "Active"
  },
  {
    ...mockCarbonCredits[2],
    id: "p002",
    creditId: "cr003",
    quantity: 25,
    purchaseDate: "2023-12-05",
    status: "Retired"
  },
  {
    ...mockCarbonCredits[4],
    id: "p003",
    creditId: "cr005",
    quantity: 40,
    purchaseDate: "2024-01-20",
    status: "Active"
  }
];

export const useCredits = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [allCredits, setAllCredits] = useState<CarbonCredit[]>([]);
  const [featuredCredits, setFeaturedCredits] = useState<CarbonCredit[]>([]);
  const [purchasedCredits, setPurchasedCredits] = useState<PurchasedCredit[]>([]);

  // Simulate loading from API
  useEffect(() => {
    const loadData = async () => {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setAllCredits(mockCarbonCredits);
      setFeaturedCredits(mockCarbonCredits.slice(0, 3));
      setPurchasedCredits(mockPurchasedCredits);
      setIsLoading(false);
    };

    loadData();
  }, []);

  const getCredit = (id: string): CarbonCredit | undefined => {
    return allCredits.find(credit => credit.id === id);
  };

  return {
    isLoading,
    allCredits,
    featuredCredits,
    purchasedCredits,
    getCredit
  };
};
