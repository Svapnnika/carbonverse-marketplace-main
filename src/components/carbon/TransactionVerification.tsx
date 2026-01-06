import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ExternalLink, CheckCircle, XCircle, Loader2, Info } from "lucide-react";
import { getConnection, getSolanaExplorerUrl, getTransactionDetails } from '@/lib/blockchain';
import { useWalletContext } from '@/contexts/WalletContextProvider';
import { toast } from 'sonner';

interface TransactionVerificationProps {
  transactionSignature: string | null;
  onVerified?: (result: boolean) => void;
}

export const TransactionVerification = ({ transactionSignature, onVerified }: TransactionVerificationProps) => {
  const { network } = useWalletContext();
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const handleVerify = async () => {
    if (!transactionSignature) return;
    
    setIsVerifying(true);
    try {
      const connection = getConnection(network);
      const result = await getTransactionDetails(connection, transactionSignature);
      
      setVerificationResult(result);
      
      if (onVerified && result) {
        onVerified(result.isSuccessful);
      }
    } catch (error) {
      console.error("Verification error:", error);
      toast.error("Failed to verify transaction");
    } finally {
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (transactionSignature) {
      handleVerify();
    }
  }, [transactionSignature]);

  if (!transactionSignature) return null;

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Blockchain Verification</CardTitle>
        <CardDescription>
          Verify your transaction on the Solana blockchain
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isVerifying ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : verificationResult ? (
          <div className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <span className="font-medium">Status:</span>
              {verificationResult.isSuccessful ? (
                <span className="flex items-center text-green-600">
                  <CheckCircle className="h-4 w-4 mr-1" /> Confirmed
                </span>
              ) : (
                <span className="flex items-center text-red-600">
                  <XCircle className="h-4 w-4 mr-1" /> Failed
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Transaction ID:</span>
              <span className="text-xs font-mono bg-muted px-2 py-0.5 rounded">
                {`${transactionSignature.slice(0, 8)}...${transactionSignature.slice(-8)}`}
              </span>
            </div>
            {verificationResult.blockTime && (
              <div className="flex items-center gap-2">
                <span className="font-medium">Time:</span>
                <span>{verificationResult.blockTime.toLocaleString()}</span>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="font-medium">Slot:</span>
              <span>{verificationResult.slot.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Fee:</span>
              <span>{verificationResult.fee.toFixed(6)} SOL</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-medium">Network:</span>
              <span className="capitalize">{network}</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-4 text-muted-foreground">
            <p>Transaction verification data unavailable</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleVerify}
          disabled={isVerifying || !transactionSignature}
        >
          {isVerifying ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Verifying...
            </>
          ) : (
            "Refresh"
          )}
        </Button>
        
        <Button
          variant="default"
          size="sm"
          onClick={() => window.open(getSolanaExplorerUrl(transactionSignature, network), '_blank')}
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          View on Explorer
        </Button>
      </CardFooter>
    </Card>
  );
};

export default TransactionVerification;
