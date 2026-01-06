
import { useWallet } from '@solana/wallet-adapter-react';
import { PublicKey, Transaction, LAMPORTS_PER_SOL, TransactionInstruction } from '@solana/web3.js';
import { useState, useCallback, useEffect } from 'react';
import { toast } from 'sonner';
import { useWalletContext } from '@/contexts/WalletContextProvider';
import { getConnection } from '@/lib/blockchain';

export function useSolanaWallet() {
  const { publicKey, signTransaction, connected, connecting } = useWallet();
  const { connection, network } = useWalletContext();
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoadingBalance, setIsLoadingBalance] = useState(false);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const getBalance = useCallback(async () => {
    if (!publicKey) return null;
    
    try {
      setIsLoadingBalance(true);
      const balance = await connection.getBalance(publicKey);
      const solBalance = balance / LAMPORTS_PER_SOL;
      setBalance(solBalance);
      return solBalance;
    } catch (error) {
      console.error('Error fetching balance:', error);
      toast.error('Failed to fetch wallet balance');
      return null;
    } finally {
      setIsLoadingBalance(false);
    }
  }, [connection, publicKey]);

  const requestAirdrop = useCallback(async () => {
    if (!publicKey) {
      toast.error('Wallet not connected');
      return false;
    }

    if (network === 'mainnet-beta') {
      toast.error('Airdrop not available on mainnet');
      return false;
    }

    try {
      toast.loading('Requesting SOL airdrop...');
      const signature = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
      await connection.confirmTransaction(signature);
      toast.success('Received 1 SOL');
      await getBalance();
      return true;
    } catch (error) {
      console.error('Airdrop error:', error);
      
      // Show more specific error message
      if (error instanceof Error && error.message.includes("429")) {
        toast.error('Airdrop limit reached. Please try again later or use the Solana faucet website.');
      } else {
        toast.error('Failed to request airdrop');
      }
      return false;
    }
  }, [connection, publicKey, network, getBalance]);

  const getTransactionHistory = useCallback(async () => {
    if (!publicKey) return [];
    
    try {
      setIsLoadingHistory(true);
      // Get recent transactions for the connected wallet
      const signatures = await connection.getSignaturesForAddress(publicKey, { limit: 10 });
      
      // For each signature, get the transaction details
      const transactionDetails = await Promise.all(
        signatures.map(async (sig) => {
          const tx = await connection.getTransaction(sig.signature);
          return {
            signature: sig.signature,
            timestamp: sig.blockTime ? new Date(sig.blockTime * 1000).toISOString() : 'Unknown',
            status: sig.err ? 'Failed' : 'Confirmed',
            slot: sig.slot,
            fee: tx?.meta?.fee ? tx.meta.fee / LAMPORTS_PER_SOL : 0,
            type: detectTransactionType(tx),
          };
        })
      );
      
      setTransactions(transactionDetails);
      return transactionDetails;
    } catch (error) {
      console.error('Error fetching transaction history:', error);
      toast.error('Failed to fetch transaction history');
      return [];
    } finally {
      setIsLoadingHistory(false);
    }
  }, [connection, publicKey]);

  // Helper function to detect transaction type based on program ID
  const detectTransactionType = (tx: any) => {
    if (!tx || !tx.transaction) return 'Unknown';
    
    const instructions = tx.transaction.message.instructions;
    
    // Check for system program transfers
    if (instructions.some((ix: any) => 
      ix.programId?.equals(PublicKey.default) && 
      ix.data[0] === 2 // Transfer instruction in System Program
    )) {
      return 'Transfer';
    }
    
    // Check for our carbon credit program
    if (instructions.some((ix: any) => 
      ix.programId?.toBase58() === 'CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV'
    )) {
      // Determine carbon credit operation type based on the first byte
      const carbonIx = instructions.find((ix: any) => 
        ix.programId?.toBase58() === 'CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV'
      );
      
      if (carbonIx) {
        const opCode = carbonIx.data[0];
        switch (opCode) {
          case 0: return 'Carbon Credit Purchase';
          case 1: return 'Carbon Credit Mint';
          case 2: return 'Carbon Credit Retirement';
          case 3: return 'Carbon Credit Transfer';
          default: return 'Carbon Credit Operation';
        }
      }
    }
    
    return 'Other';
  };

  // Detect wallet connection and get balance
  const refreshWalletState = useCallback(async () => {
    if (connected && publicKey) {
      await getBalance();
      await getTransactionHistory();
    } else {
      setBalance(null);
      setTransactions([]);
    }
  }, [connected, publicKey, getBalance, getTransactionHistory]);

  // Refresh balance when network changes
  useEffect(() => {
    if (connected && publicKey) {
      getBalance();
    }
  }, [network, connected, publicKey, getBalance]);

  // Execute custom transaction on Solana
  const executeTransaction = useCallback(async (
    instructions: TransactionInstruction[],
    signers?: any[]
  ) => {
    if (!connected || !publicKey || !signTransaction) {
      toast.error('Wallet not connected or does not support signing');
      return { success: false };
    }
    
    try {
      toast.loading('Creating transaction...');
      
      // Create transaction and add instructions
      const transaction = new Transaction();
      instructions.forEach(instruction => transaction.add(instruction));
      
      // Get recent blockhash and set fee payer
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = publicKey;
      
      // Sign transaction
      const signedTransaction = await signTransaction(transaction);
      
      // If additional signers are provided, have them sign too
      if (signers?.length) {
        signedTransaction.partialSign(...signers);
      }
      
      // Send raw transaction
      const txid = await connection.sendRawTransaction(signedTransaction.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(txid);
      
      toast.success('Transaction executed successfully');
      console.log('Transaction ID:', txid);
      
      // Refresh balance and transaction history
      await refreshWalletState();
      
      return { 
        success: true,
        signature: txid
      };
    } catch (error) {
      console.error('Transaction error:', error);
      toast.error('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return { success: false, error };
    }
  }, [connected, publicKey, signTransaction, connection, refreshWalletState]);

  return {
    publicKey,
    connected,
    connecting,
    signTransaction,
    balance,
    isLoadingBalance,
    getBalance,
    requestAirdrop,
    refreshWalletState,
    connection,
    transactions,
    isLoadingHistory,
    getTransactionHistory,
    executeTransaction
  };
}
