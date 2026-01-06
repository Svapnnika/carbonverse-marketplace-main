
import React, { useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PortfolioStats from '@/components/PortfolioStats';
import PurchasedCreditsTable from '@/components/PurchasedCreditsTable';
import { useCredits } from '@/hooks/useCredits';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useWallet } from '@solana/wallet-adapter-react';
import WalletStatus from '@/components/WalletStatus';

const Dashboard = () => {
  const { purchasedCredits, isLoading } = useCredits();
  const { connected } = useWallet();
  const hasCredits = purchasedCredits.length > 0;

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow py-8">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
            <div>
              <h1 className="text-3xl font-bold mb-2">Carbon Credit Dashboard</h1>
              <p className="text-muted-foreground">
                Track and manage your carbon credit portfolio
              </p>
            </div>
          </div>

          {!connected ? (
            <div className="text-center py-20 bg-muted/30 rounded-lg">
              <h2 className="text-2xl font-medium mb-2">Connect Your Wallet</h2>
              <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                Connect your Solana wallet to view your carbon credit dashboard and manage your assets.
              </p>
            </div>
          ) : isLoading ? (
            <div className="space-y-6 animate-pulse">
              <div className="h-[300px] bg-muted rounded-lg"></div>
              <div className="h-[400px] bg-muted rounded-lg"></div>
            </div>
          ) : !hasCredits ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1">
                <WalletStatus />
              </div>
              <div className="md:col-span-2 text-center py-20 bg-muted/30 rounded-lg">
                <h2 className="text-2xl font-medium mb-2">No Carbon Credits Yet</h2>
                <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                  Start your carbon offsetting journey by purchasing carbon credits from our marketplace.
                </p>
                <Link to="/marketplace">
                  <Button>
                    Explore Marketplace 
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1">
                <WalletStatus />
              </div>
              <div className="md:col-span-2">
                <Tabs defaultValue="overview" className="space-y-8">
                  <TabsList>
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="credits">
                      My Credits
                      <Badge className="ml-2 bg-primary/20 text-primary border-primary/30">
                        {purchasedCredits.length}
                      </Badge>
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="overview" className="space-y-8">
                    <PortfolioStats purchasedCredits={purchasedCredits} />
                  </TabsContent>
                  
                  <TabsContent value="credits">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h2 className="text-xl font-semibold">Purchased Carbon Credits</h2>
                        <Link to="/marketplace">
                          <Button variant="outline" size="sm">
                            Purchase More
                          </Button>
                        </Link>
                      </div>
                      <PurchasedCreditsTable credits={purchasedCredits} />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;
