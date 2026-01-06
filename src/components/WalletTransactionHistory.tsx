
import React, { useEffect, useState } from 'react';
import { useSolanaWallet } from '@/hooks/useSolanaWallet';
import { PublicKey } from '@solana/web3.js';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowUpRight, ArrowDownRight, ExternalLink } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Transaction {
  signature: string;
  timestamp: number;
  slot: number;
  type: 'received' | 'sent' | 'other';
  amount?: number;
  otherParty?: string;
}

const WalletTransactionHistory: React.FC = () => {
  const { connected, publicKey, connection } = useSolanaWallet();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const fetchTransactions = async () => {
    if (!connected || !publicKey || !connection) return;

    setIsLoading(true);
    try {
      const signatures = await connection.getSignaturesForAddress(publicKey, { limit: 10 });
      
      const txns = await Promise.all(
        signatures.map(async (sig) => {
          try {
            const tx = await connection.getParsedTransaction(sig.signature);
            let type: 'received' | 'sent' | 'other' = 'other';
            let amount: number | undefined;
            let otherParty: string | undefined;

            if (tx && tx.meta && tx.transaction.message.instructions.length > 0) {
              const preBalances = tx.meta.preBalances;
              const postBalances = tx.meta.postBalances;
              
              // Basic determination of transaction type and amount
              const accountIndex = tx.transaction.message.accountKeys.findIndex(
                key => key.pubkey.toString() === publicKey.toString()
              );

              if (accountIndex !== -1) {
                if (postBalances[accountIndex] > preBalances[accountIndex]) {
                  type = 'received';
                  amount = (postBalances[accountIndex] - preBalances[accountIndex]) / 1000000000;
                } else if (postBalances[accountIndex] < preBalances[accountIndex]) {
                  type = 'sent';
                  amount = (preBalances[accountIndex] - postBalances[accountIndex]) / 1000000000;
                  
                  // Find the destination account (simplistic approach)
                  const instructions = tx.transaction.message.instructions;
                  for (const instruction of instructions) {
                    if ('accounts' in instruction && Array.isArray(instruction.accounts) && instruction.accounts.length > 1) {
                      const destIndex = instruction.accounts[1];
                      // Fix the comparison: check if destIndex is a number and not equal to accountIndex
                      if (typeof destIndex === 'number' && destIndex !== accountIndex) {
                        const destKey = tx.transaction.message.accountKeys[destIndex]?.pubkey;
                        if (destKey) {
                          otherParty = destKey.toString();
                          break;
                        }
                      }
                    }
                  }
                }
              }
            }

            return {
              signature: sig.signature,
              timestamp: sig.blockTime || 0,
              slot: sig.slot,
              type,
              amount,
              otherParty
            };
          } catch (err) {
            console.error("Error parsing transaction:", err);
            return {
              signature: sig.signature,
              timestamp: sig.blockTime || 0,
              slot: sig.slot,
              type: 'other' as const
            };
          }
        })
      );

      setTransactions(txns);
    } catch (error) {
      console.error("Failed to fetch transaction history:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (connected && publicKey) {
      fetchTransactions();
    }
  }, [connected, publicKey]);

  if (!connected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-center py-4">
            Connect your wallet to view transaction history
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Recent Transactions</CardTitle>
        <button 
          onClick={fetchTransactions} 
          className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded hover:bg-primary/90 transition-colors"
        >
          Refresh
        </button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : transactions.length > 0 ? (
          <div className="space-y-4">
            {transactions.map((tx) => (
              <div key={tx.signature} className="border-b border-border pb-3 last:border-0">
                <div className="flex justify-between items-start">
                  <div className="flex items-center">
                    {tx.type === 'received' ? (
                      <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-full text-green-600 dark:text-green-400 mr-3">
                        <ArrowDownRight className="h-4 w-4" />
                      </div>
                    ) : tx.type === 'sent' ? (
                      <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-full text-amber-600 dark:text-amber-400 mr-3">
                        <ArrowUpRight className="h-4 w-4" />
                      </div>
                    ) : (
                      <div className="bg-gray-100 dark:bg-gray-800 p-2 rounded-full text-gray-500 mr-3">
                        <ExternalLink className="h-4 w-4" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium">
                        {tx.type === 'received' 
                          ? 'Received' 
                          : tx.type === 'sent' 
                            ? 'Sent' 
                            : 'Transaction'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {tx.timestamp ? formatDistanceToNow(tx.timestamp * 1000, { addSuffix: true }) : 'Unknown time'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    {tx.amount && (
                      <p className={`font-semibold ${tx.type === 'received' ? 'text-green-600 dark:text-green-400' : tx.type === 'sent' ? 'text-amber-600 dark:text-amber-400' : ''}`}>
                        {tx.type === 'received' ? '+' : tx.type === 'sent' ? '-' : ''}{tx.amount.toFixed(4)} SOL
                      </p>
                    )}
                    <a 
                      href={`https://explorer.solana.com/tx/${tx.signature}?cluster=devnet`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs flex items-center justify-end hover:underline text-blue-500"
                    >
                      View on Explorer
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </div>
                </div>
                {tx.otherParty && (
                  <p className="mt-1 text-xs text-muted-foreground ml-11">
                    To: {tx.otherParty.slice(0, 8)}...{tx.otherParty.slice(-4)}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center py-4 text-muted-foreground">
            No transactions found. Try requesting a SOL airdrop!
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default WalletTransactionHistory;
