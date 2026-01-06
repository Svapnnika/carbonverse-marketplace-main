
import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarbonCreditCard from '@/components/CarbonCreditCard';
import MarketplaceFilters from '@/components/MarketplaceFilters';
import { useCredits } from '@/hooks/useCredits';
import { CarbonCredit } from '@/types/carbon';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search } from 'lucide-react';

const categories = [
  { id: 'Forestry', label: 'Forestry' },
  { id: 'Renewable Energy', label: 'Renewable Energy' },
  { id: 'Blue Carbon', label: 'Blue Carbon' },
  { id: 'Waste Management', label: 'Waste Management' }
];

const Marketplace = () => {
  const { allCredits, isLoading } = useCredits();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCredits, setFilteredCredits] = useState<CarbonCredit[]>([]);
  
  // Explicitly type filters state with a tuple for priceRange
  const [filters, setFilters] = useState<{
    priceRange: [number, number];
    categories: string[];
    sort: string;
  }>({
    priceRange: [0, 100],
    categories: [],
    sort: 'newest'
  });

  useEffect(() => {
    if (!isLoading) {
      let results = [...allCredits];
      
      // Apply search filter
      if (searchTerm) {
        results = results.filter(credit => 
          credit.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          credit.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          credit.location.toLowerCase().includes(searchTerm.toLowerCase())
        );
      }
      
      // Apply price filter
      results = results.filter(credit => 
        credit.price >= filters.priceRange[0] && 
        credit.price <= filters.priceRange[1]
      );
      
      // Apply category filter
      if (filters.categories.length > 0) {
        results = results.filter(credit => 
          filters.categories.includes(credit.category)
        );
      }
      
      // Apply sorting
      switch (filters.sort) {
        case 'price_asc':
          results.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          results.sort((a, b) => b.price - a.price);
          break;
        case 'newest':
          results.sort((a, b) => new Date(b.issueDate).getTime() - new Date(a.issueDate).getTime());
          break;
        case 'oldest':
          results.sort((a, b) => new Date(a.issueDate).getTime() - new Date(b.issueDate).getTime());
          break;
        default:
          break;
      }
      
      setFilteredCredits(results);
    }
  }, [allCredits, isLoading, searchTerm, filters]);

  const handleFilterChange = (name: string, value: any) => {
    setFilters(prev => {
      // For priceRange, ensure we're maintaining the tuple type
      if (name === 'priceRange') {
        return {
          ...prev,
          [name]: value as [number, number]
        };
      }
      
      return {
        ...prev,
        [name]: value
      };
    });
  };

  const resetFilters = () => {
    setFilters({
      priceRange: [0, 100] as [number, number],
      categories: [],
      sort: 'newest'
    });
    setSearchTerm('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Carbon Credit Marketplace</h1>
            <p className="text-muted-foreground">
              Browse and purchase verified carbon credits from projects around the world.
            </p>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, description, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <MarketplaceFilters 
                filters={filters}
                availableCategories={categories}
                onChange={handleFilterChange}
                onReset={resetFilters}
              />
            </div>
            
            <div className="lg:col-span-3">
              {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="rounded-lg bg-muted h-[400px] animate-pulse"></div>
                  ))}
                </div>
              ) : filteredCredits.length > 0 ? (
                <div>
                  <div className="flex justify-between items-center mb-6">
                    <p className="text-muted-foreground">
                      Showing {filteredCredits.length} result{filteredCredits.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredCredits.map((credit) => (
                      <CarbonCreditCard key={credit.id} credit={credit} />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-20">
                  <h3 className="text-xl font-medium mb-2">No carbon credits found</h3>
                  <p className="text-muted-foreground mb-4">
                    Try adjusting your filters or search term
                  </p>
                  <Button onClick={resetFilters}>Reset Filters</Button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Marketplace;
