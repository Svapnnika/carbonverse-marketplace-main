
import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import CarbonCreditCard from './CarbonCreditCard';
import { useCredits } from '@/hooks/useCredits';

const FeaturedSection = () => {
  const { featuredCredits, isLoading } = useCredits();

  return (
    <section className="py-16">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold mb-2">Featured Carbon Credits</h2>
            <p className="text-muted-foreground max-w-2xl">
              Discover high-impact projects that contribute to carbon reduction and environmental conservation.
            </p>
          </div>
          <Link to="/marketplace">
            <Button variant="outline">View All</Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="rounded-lg bg-muted h-[420px] animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCredits.map((credit) => (
              <CarbonCreditCard key={credit.id} credit={credit} featured={true} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedSection;
