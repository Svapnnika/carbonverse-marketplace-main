
import { FC, useEffect, useState } from 'react';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { toast } from 'sonner';
import { Loader2, WalletCards, Coins } from 'lucide-react';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { NetworkSelector } from './NetworkSelector';
import { Button } from '@/components/ui/button';
import { requestAirdrop } from '@/lib/blockchain';
import { useWalletContext } from '@/contexts/WalletContextProvider';

export const WalletConnectButton: FC = () => {
  const { connected, connecting, disconnecting, publicKey, wallet } = useWallet();
  const { balance, getBalance, isLoadingBalance } = useSolanaWallet();
  const { network, connection } = useWalletContext();
  const [isRequestingAirdrop, setIsRequestingAirdrop] = useState(false);

  useEffect(() => {
    if (connected && publicKey) {
      toast.success(`Wallet Connected: ${publicKey.toBase58().slice(0, 8)}...`);
      getBalance();
    }
  }, [connected, publicKey, getBalance]);

  useEffect(() => {
    if (disconnecting) {
      toast.info("Disconnecting wallet...");
    }
  }, [disconnecting]);

  // Refresh balance when network changes
  useEffect(() => {
    if (connected && publicKey) {
      getBalance();
    }
  }, [network, connected, publicKey, getBalance]);

  const displayAddress = publicKey ? 
    `${publicKey.toBase58().slice(0, 6)}...${publicKey.toBase58().slice(-4)}` : 
    '';

  const handleAirdropClick = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!connected || !publicKey) return;
    
    // Only allow airdrops on devnet for the MVP
    if (network === 'mainnet-beta') {
      toast.error("Airdrops are not available on mainnet");
      return;
    }
    
    setIsRequestingAirdrop(true);
    try {
      await requestAirdrop(connection, publicKey, network as 'devnet' | 'testnet');
      toast.success("Received 1 SOL for testing");
      await getBalance(); // Refresh balance after airdrop
    } catch (error) {
      console.error("Airdrop error:", error);
      toast.error("Failed to request airdrop. Try again later.");
    } finally {
      setIsRequestingAirdrop(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <NetworkSelector />
      <div className="relative">
        <WalletMultiButton 
          className={`wallet-adapter-button ${connected ? 'bg-green-500' : connecting ? 'bg-amber-500' : 'bg-primary'} text-white px-4 py-2 rounded hover:opacity-80 transition-colors min-w-[140px]`}
        >
          {connecting && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          {connected 
            ? (
              <div className="flex items-center gap-2">
                <WalletCards className="h-4 w-4" />
                <span>{wallet?.adapter.name || 'Wallet'}: {displayAddress}</span>
                {balance !== null && !isLoadingBalance && (
                  <div className="ml-2 flex items-center gap-1 bg-green-600 rounded-full px-2 py-0.5 text-xs">
                    <Coins className="h-3 w-3" />
                    <span>{balance.toFixed(2)} SOL</span>
                  </div>
                )}
                {isLoadingBalance && (
                  <Loader2 className="ml-2 h-3 w-3 animate-spin" />
                )}
              </div>
            ) 
            : connecting 
              ? 'Connecting...' 
              : 'Connect Wallet'}
        </WalletMultiButton>
        
        {connected && publicKey && network !== 'mainnet-beta' && (
          <Button 
            variant="outline"
            size="sm" 
            onClick={handleAirdropClick}
            disabled={isRequestingAirdrop}
            className="absolute -bottom-8 right-0 text-xs bg-blue-500 text-white px-2 py-1 rounded hover:bg-blue-600 transition-colors"
          >
            {isRequestingAirdrop ? (
              <>
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                Requesting SOL...
              </>
            ) : (
              <>Get Test SOL</>
            )}
          </Button>
        )}
      </div>
    </div>
  );
};
