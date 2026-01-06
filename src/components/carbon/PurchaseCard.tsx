
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { useWallet } from '@solana/wallet-adapter-react';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { CarbonCredit } from '@/types/carbon';
import { formatPrice } from '@/lib/utils';
import { CreditCard, Loader2, Check, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { useCarbonContract } from '@/hooks/useCarbonContract';
import { TransactionVerification } from './TransactionVerification';
import { getSolanaExplorerUrl } from '@/lib/blockchain';
import { useWalletContext } from '@/contexts/WalletContextProvider';

interface PurchaseCardProps {
  credit: CarbonCredit;
  onTransactionComplete?: (signature: string) => void;
}

export const PurchaseCard = ({ credit, onTransactionComplete }: PurchaseCardProps) => {
  const [quantity, setQuantity] = useState(1);
  const { connected, publicKey } = useWallet();
  const { balance } = useSolanaWallet();
  const { purchaseCredit, isLoading } = useCarbonContract();
  const [transactionSignature, setTransactionSignature] = useState<string | null>(null);
  const [purchaseStatus, setPurchaseStatus] = useState<'idle' | 'processing' | 'success' | 'failed'>('idle');
  const { network } = useWalletContext();
  
  const availablePercentage = (credit.available / credit.amount) * 100;
  const totalPrice = credit.price * quantity;
  const networkFee = 0.000005; // Estimated network fee in SOL

  const handleBuy = async () => {
    if (!connected || !publicKey) {
      toast.error("Please connect your wallet to purchase carbon credits");
      return;
    }

    if (!balance || balance < totalPrice + networkFee) {
      toast.error(`You need at least ${totalPrice + networkFee} SOL to complete this purchase`);
      return;
    }

    setPurchaseStatus('processing');
    
    try {
      const signature = await purchaseCredit(
        credit.id,
        quantity,
        credit.price
      );
      
      if (signature) {
        setTransactionSignature(signature);
        setPurchaseStatus('success');
        toast.success(`You've purchased ${quantity} carbon credits from ${credit.name}`);
        
        // Call the parent component's callback if provided
        if (onTransactionComplete) {
          onTransactionComplete(signature);
        }
      } else {
        setPurchaseStatus('failed');
        toast.error("Transaction failed to process");
      }
    } catch (error) {
      console.error("Purchase error:", error);
      setPurchaseStatus('failed');
      toast.error("There was an error processing your transaction");
    }
  };

  const handleVerified = (success: boolean) => {
    if (success && purchaseStatus === 'processing') {
      setPurchaseStatus('success');
    } else if (!success && purchaseStatus === 'processing') {
      setPurchaseStatus('failed');
    }
  };

  return (
    <div className="space-y-4">
      <Card className="sticky top-24">
        <CardHeader>
          <CardTitle>Purchase Carbon Credits</CardTitle>
          <CardDescription>
            Support this project by offsetting your carbon footprint
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex justify-between mb-2">
              <span className="text-sm text-muted-foreground">Available</span>
              <span className="text-sm font-medium">
                {credit.available} of {credit.amount} tCO₂e
              </span>
            </div>
            <Progress value={availablePercentage} className="h-2" />
          </div>

          <div className="flex justify-between items-center">
            <span className="text-lg font-bold">{formatPrice(credit.price)}</span>
            <span className="text-sm text-muted-foreground">Per Credit</span>
          </div>

          <div className="pt-2">
            <label className="text-sm font-medium mb-1 block">
              Quantity (tCO₂e)
            </label>
            <div className="flex items-center">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1 || isLoading || purchaseStatus === 'processing'}
              >
                -
              </Button>
              <Input
                type="number"
                value={quantity}
                onChange={(e) => {
                  const val = parseInt(e.target.value);
                  if (!isNaN(val) && val > 0 && val <= credit.available) {
                    setQuantity(val);
                  }
                }}
                className="text-center mx-2"
                min={1}
                max={credit.available}
                disabled={isLoading || purchaseStatus === 'processing'}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(credit.available, quantity + 1))}
                disabled={quantity >= credit.available || isLoading || purchaseStatus === 'processing'}
              >
                +
              </Button>
            </div>
          </div>

          <div className="bg-muted rounded-lg p-4 mt-4">
            <div className="flex justify-between mb-1">
              <span>Subtotal</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="flex justify-between mb-1 text-sm text-muted-foreground">
              <span>Network Fee</span>
              <span>~{formatPrice(networkFee)}</span>
            </div>
            <div className="border-t border-border mt-2 pt-2 flex justify-between font-bold">
              <span>Total</span>
              <span>{formatPrice(totalPrice + networkFee)}</span>
            </div>
          </div>
          
          {/* Show network information */}
          <div className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded">
            <p className="flex items-center">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Transaction will be processed on the Solana {network} network
            </p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-2">
          <Button 
            className="w-full" 
            size="lg"
            onClick={handleBuy}
            disabled={
              isLoading || 
              !connected || 
              purchaseStatus === 'processing' || 
              (balance !== null && balance < totalPrice + networkFee)
            }
          >
            {purchaseStatus === 'processing' ? (
              <div className="flex items-center">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Processing Transaction...
              </div>
            ) : purchaseStatus === 'success' ? (
              <div className="flex items-center">
                <Check className="mr-2 h-4 w-4" />
                Purchase Complete
              </div>
            ) : !connected ? (
              <div className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" />
                Connect Wallet to Buy
              </div>
            ) : balance !== null && balance < totalPrice + networkFee ? (
              <div className="flex items-center">
                <AlertTriangle className="mr-2 h-4 w-4" />
                Insufficient Balance
              </div>
            ) : (
              <div className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" />
                Buy Carbon Credits
              </div>
            )}
          </Button>
          
          {/* Show link to explorer if transaction is processing */}
          {purchaseStatus === 'processing' && transactionSignature && (
            <a 
              href={getSolanaExplorerUrl(transactionSignature, network)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-blue-500 underline text-center"
            >
              View Transaction on Explorer
            </a>
          )}
        </CardFooter>
      </Card>

      {/* Display transaction verification component when a transaction is made */}
      {transactionSignature && (
        <TransactionVerification 
          transactionSignature={transactionSignature} 
          onVerified={handleVerified}
        />
      )}
    </div>
  );
};

export default PurchaseCard;
