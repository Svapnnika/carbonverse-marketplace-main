
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PurchasedCredit } from "@/types/carbon";
import { Loader2, ExternalLink } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { getSolanaExplorerUrl } from "@/lib/blockchain";
import { useWalletContext } from "@/contexts/WalletContextProvider";

interface RetirementConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  credit: PurchasedCredit | null;
  onConfirm: (creditId: string, beneficiary: string, reason: string) => Promise<boolean>;
}

export function RetirementConfirmationDialog({
  open,
  onOpenChange,
  credit,
  onConfirm,
}: RetirementConfirmationDialogProps) {
  const [beneficiary, setBeneficiary] = useState("");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [transactionSignature, setTransactionSignature] = useState<string | null>(null);
  const { network } = useWalletContext();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!credit) return;
    
    setIsSubmitting(true);
    
    try {
      const result = await onConfirm(credit.creditId, beneficiary, reason);
      
      if (result) {
        // In a real implementation, the onConfirm would return the transaction signature
        // Here we're just simulating it with a random value for demonstration
        const mockSignature = "5KtP3xC6K5JxvJwfEfjGgvHwwNrXHgqhQRZKGbKAKxzUGMGXJW5K5F2aXQkQS5zNXq9zRFpzhGFxJDSbsj6Zgq5X";
        setTransactionSignature(mockSignature);
        
        toast({
          title: "Carbon Credits Retired",
          description: `Successfully retired ${credit.quantity} credits from ${credit.name}`
        });
      } else {
        toast({
          title: "Retirement Failed",
          description: "Failed to retire carbon credits. Please try again.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Error retiring credits:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred during the retirement process.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset form when dialog opens/closes
  React.useEffect(() => {
    if (open) {
      setBeneficiary("");
      setReason("");
      setTransactionSignature(null);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        {!transactionSignature ? (
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>Retire Carbon Credits</DialogTitle>
              <DialogDescription>
                Retiring carbon credits permanently removes them from circulation,
                representing your commitment to offsetting carbon emissions.
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-4 space-y-4">
              {credit && (
                <div className="bg-muted p-3 rounded-md">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="font-medium">Project:</div>
                    <div>{credit.name}</div>
                    <div className="font-medium">Credits to Retire:</div>
                    <div>{credit.quantity} tCO₂e</div>
                    <div className="font-medium">Purchase Date:</div>
                    <div>{new Date(credit.purchaseDate).toLocaleDateString()}</div>
                  </div>
                </div>
              )}
              
              <div className="space-y-2">
                <Label htmlFor="beneficiary">Beneficiary</Label>
                <Input
                  id="beneficiary"
                  placeholder="Organization or individual name"
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  The entity on whose behalf these credits are being retired
                </p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="reason">Retirement Reason</Label>
                <Textarea
                  id="reason"
                  placeholder="Explain why you're retiring these credits"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  rows={3}
                  required
                />
                <p className="text-xs text-muted-foreground">
                  This information will be permanently stored on the blockchain
                </p>
              </div>
            </div>
            
            <DialogFooter>
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  "Confirm Retirement"
                )}
              </Button>
            </DialogFooter>
          </form>
        ) : (
          <div>
            <DialogHeader>
              <DialogTitle>Retirement Successful</DialogTitle>
              <DialogDescription>
                Your carbon credits have been successfully retired on the blockchain
              </DialogDescription>
            </DialogHeader>
            
            <div className="py-6 space-y-4">
              <div className="bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 rounded-md p-4 text-center">
                <svg className="mx-auto h-12 w-12 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <h3 className="mt-2 text-sm font-medium text-green-800 dark:text-green-200">Retirement Complete</h3>
                <p className="mt-1 text-sm text-green-700 dark:text-green-300">
                  Your transaction has been confirmed on the Solana blockchain
                </p>
              </div>
              
              <div className="space-y-3">
                <div className="text-sm">
                  <span className="font-medium">Transaction ID:</span>
                  <code className="ml-2 bg-muted px-1 py-0.5 rounded text-xs">
                    {transactionSignature.slice(0, 12)}...{transactionSignature.slice(-12)}
                  </code>
                </div>
                
                <div className="text-sm">
                  <span className="font-medium">Status:</span>
                  <span className="ml-2 inline-flex items-center rounded-full bg-green-100 dark:bg-green-900 px-2.5 py-0.5 text-xs font-medium text-green-800 dark:text-green-300">
                    Confirmed
                  </span>
                </div>
                
                <div className="text-sm">
                  <span className="font-medium">Beneficiary:</span>
                  <span className="ml-2">{beneficiary}</span>
                </div>
              </div>
            </div>
            
            <DialogFooter className="flex items-center justify-between">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              
              <Button
                variant="default"
                onClick={() => window.open(getSolanaExplorerUrl(transactionSignature, network), '_blank')}
              >
                <ExternalLink className="mr-2 h-4 w-4" />
                View on Explorer
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default RetirementConfirmationDialog;
