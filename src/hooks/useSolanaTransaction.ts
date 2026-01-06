
import { useWallet } from '@solana/wallet-adapter-react';
import { useConnection } from '@solana/wallet-adapter-react';
import { 
  Transaction, 
  SystemProgram, 
  PublicKey, 
  LAMPORTS_PER_SOL 
} from '@solana/web3.js';
import { useToast } from '@/components/ui/use-toast';

export const useSolanaTransaction = () => {
  const { connection } = useConnection();
  const { publicKey, sendTransaction } = useWallet();
  const { toast } = useToast();

  const purchaseCredit = async (amount: number, receiverAddress: string) => {
    if (!publicKey) {
      toast({
        title: "Error",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return;
    }

    try {
      // Create a test transaction (this should be replaced with actual smart contract interaction)
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: new PublicKey(receiverAddress),
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      const signature = await sendTransaction(transaction, connection);
      await connection.confirmTransaction(signature, 'confirmed');

      toast({
        title: "Transaction Successful",
        description: `Purchased ${amount} carbon credits. Signature: ${signature.slice(0, 8)}...`,
      });

      return signature;
    } catch (error) {
      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
    }
  };

  const getBalance = async () => {
    if (!publicKey) return 0;
    try {
      return await connection.getBalance(publicKey) / LAMPORTS_PER_SOL;
    } catch {
      return 0;
    }
  };

  return {
    purchaseCredit,
    getBalance,
    isConnected: !!publicKey,
    walletAddress: publicKey?.toBase58(),
  };
};
