
import React, { useEffect } from 'react';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, RefreshCw, Coins } from 'lucide-react';

export const WalletStatus: React.FC = () => {
  const { 
    connected, 
    publicKey, 
    balance, 
    isLoadingBalance, 
    getBalance, 
    requestAirdrop,
    refreshWalletState
  } = useSolanaWallet();

  useEffect(() => {
    if (connected && publicKey) {
      refreshWalletState();
    }
  }, [connected, publicKey, refreshWalletState]);

  if (!connected) {
    return null;
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Wallet Status</CardTitle>
        <CardDescription>
          Connected to Solana Devnet
        </CardDescription>
      </CardHeader>
      <CardContent className="pb-2">
        <div className="space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Address:</span>
            <span className="text-sm font-medium">
              {publicKey?.toBase58().slice(0, 8)}...{publicKey?.toBase58().slice(-8)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Balance:</span>
            <div className="flex items-center">
              {isLoadingBalance ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : (
                <>
                  <span className="text-sm font-medium mr-2">
                    {balance !== null ? `${balance.toFixed(4)} SOL` : 'Unknown'}
                  </span>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-6 w-6" 
                    onClick={getBalance}
                    title="Refresh Balance"
                  >
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button 
          onClick={requestAirdrop} 
          variant="outline" 
          size="sm" 
          className="w-full"
        >
          <Coins className="mr-2 h-4 w-4" />
          Request Devnet SOL
        </Button>
      </CardFooter>
    </Card>
  );
};

export default WalletStatus;
