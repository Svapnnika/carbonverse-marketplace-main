
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CarbonCreditDetail from '@/components/CarbonCreditDetail';
import { useCredits } from '@/hooks/useCredits';
import { CarbonCredit } from '@/types/carbon';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

const CreditDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getCredit, isLoading } = useCredits();
  const [credit, setCredit] = useState<CarbonCredit | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!isLoading && id) {
      const foundCredit = getCredit(id);
      if (foundCredit) {
        setCredit(foundCredit);
      } else {
        setNotFound(true);
      }
    }
  }, [id, isLoading, getCredit]);

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          <Button
            variant="ghost"
            className="mb-6"
            onClick={handleBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          {isLoading ? (
            <div className="animate-pulse space-y-8">
              <div className="h-[400px] bg-muted rounded-lg"></div>
              <div className="space-y-3">
                <div className="h-8 bg-muted rounded w-1/3"></div>
                <div className="h-4 bg-muted rounded w-1/2"></div>
                <div className="h-4 bg-muted rounded w-1/4"></div>
              </div>
            </div>
          ) : notFound ? (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold mb-2">Carbon Credit Not Found</h2>
              <p className="text-muted-foreground mb-6">
                The carbon credit you're looking for doesn't exist or has been removed.
              </p>
              <Button onClick={() => navigate('/marketplace')}>
                Back to Marketplace
              </Button>
            </div>
          ) : credit ? (
            <CarbonCreditDetail credit={credit} />
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CreditDetail;
