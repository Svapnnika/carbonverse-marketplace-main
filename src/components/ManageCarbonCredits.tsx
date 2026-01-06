
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2, Leaf, Award, RefreshCw } from 'lucide-react';
import { PurchasedCredit } from '@/types/carbon';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { useCarbonContract } from '@/hooks/useCarbonContract';
import { formatDate } from '@/lib/utils';
import { toast } from '@/hooks/use-toast';
import { RetirementConfirmationDialog } from '@/components/RetirementConfirmationDialog';

interface ManageCarbonCreditsProps {
  credits: PurchasedCredit[];
  onRefresh: () => void;
}

const ManageCarbonCredits: React.FC<ManageCarbonCreditsProps> = ({ credits, onRefresh }) => {
  const [selectedCredits, setSelectedCredits] = useState<string[]>([]);
  const { connected, publicKey } = useSolanaWallet();
  const { retireCredits, isLoading } = useCarbonContract();
  const [retirementDialogOpen, setRetirementDialogOpen] = useState(false);
  const [selectedCredit, setSelectedCredit] = useState<PurchasedCredit | null>(null);

  const activeCredits = credits.filter(credit => credit.status === 'Active');

  const handleSelectCredit = (creditId: string) => {
    setSelectedCredits(prev => 
      prev.includes(creditId) 
        ? prev.filter(id => id !== creditId)
        : [...prev, creditId]
    );
  };

  const handleOpenRetirementDialog = () => {
    if (selectedCredits.length !== 1) {
      toast({
        title: "Please select exactly one credit to retire",
        variant: "destructive"
      });
      return;
    }

    const credit = activeCredits.find(c => c.creditId === selectedCredits[0]) || null;
    setSelectedCredit(credit);
    setRetirementDialogOpen(true);
  };

  const handleRetireCredit = async (creditId: string, beneficiary: string, reason: string) => {
    if (!connected || !publicKey) {
      toast({
        title: "Please connect your wallet to retire credits",
        variant: "destructive"
      });
      return false;
    }

    try {
      const result = await retireCredits(
        [creditId],
        beneficiary,
        reason
      );
      
      if (result.success) {
        onRefresh();
        setSelectedCredits([]);
        return true;
      }
      return false;
    } catch (error) {
      console.error("Error retiring credits:", error);
      return false;
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Leaf className="h-5 w-5 text-green-500" />
            <span>Manage Carbon Credits</span>
          </CardTitle>
          <CardDescription>
            Retire your carbon credits to offset your carbon footprint
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeCredits.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-muted-foreground">You don't have any active carbon credits</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeCredits.map(credit => (
                <div 
                  key={credit.creditId} 
                  className="flex items-center gap-3 border-b border-border pb-3 last:border-0"
                >
                  <Checkbox 
                    id={credit.creditId}
                    checked={selectedCredits.includes(credit.creditId)}
                    onCheckedChange={() => handleSelectCredit(credit.creditId)}
                  />
                  <div className="flex-grow">
                    <label 
                      htmlFor={credit.creditId} 
                      className="text-sm font-medium cursor-pointer"
                    >
                      {credit.name}
                    </label>
                    <div className="flex items-center text-xs text-muted-foreground">
                      <span className="mr-3">{credit.quantity} tCO₂e</span>
                      <span>Purchased: {formatDate(credit.purchaseDate)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex justify-between">
          <Button 
            variant="outline" 
            size="sm"
            onClick={onRefresh}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={handleOpenRetirementDialog}
            disabled={selectedCredits.length !== 1 || isLoading || !connected}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Award className="h-4 w-4 mr-2" />
                Retire Selected
              </>
            )}
          </Button>
        </CardFooter>
      </Card>

      <RetirementConfirmationDialog
        open={retirementDialogOpen}
        onOpenChange={setRetirementDialogOpen}
        credit={selectedCredit}
        onConfirm={handleRetireCredit}
      />
    </>
  );
};

export default ManageCarbonCredits;
