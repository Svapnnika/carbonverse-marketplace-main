
import { Connection, PublicKey, TransactionSignature, Transaction, LAMPORTS_PER_SOL } from '@solana/web3.js';
import { toast } from 'sonner';

// Solana network endpoints
export const SOLANA_ENDPOINTS = {
  mainnet: 'https://api.mainnet-beta.solana.com',
  devnet: 'https://api.devnet.solana.com',
  testnet: 'https://api.testnet.solana.com',
};

// Default to devnet for MVP
export const DEFAULT_NETWORK = 'devnet';

// Program IDs
export const CARBON_PROGRAM_ID = 'CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV';
export const CARBON_TREASURY = 'CTAVKGt1mpB8fNP3WxT18THzrhj4KdJYnpbDJ7JcM5e8';

// Create connection for the selected network
export function getConnection(network: 'mainnet-beta' | 'devnet' | 'testnet' = DEFAULT_NETWORK): Connection {
  const endpoint = network === 'mainnet-beta' 
    ? SOLANA_ENDPOINTS.mainnet 
    : network === 'testnet' 
      ? SOLANA_ENDPOINTS.testnet 
      : SOLANA_ENDPOINTS.devnet;
  
  return new Connection(endpoint);
}

// Explorer URL generators
export function getSolanaExplorerUrl(
  signature: TransactionSignature, 
  network: 'mainnet-beta' | 'devnet' | 'testnet' = DEFAULT_NETWORK
): string {
  const baseUrl = network === 'mainnet-beta' 
    ? 'https://explorer.solana.com' 
    : `https://explorer.solana.com/?cluster=${network}`;
  
  return `${baseUrl}/tx/${signature}`;
}

export function getAccountExplorerUrl(
  address: string | PublicKey, 
  network: 'mainnet-beta' | 'devnet' | 'testnet' = DEFAULT_NETWORK
): string {
  const baseUrl = network === 'mainnet-beta' 
    ? 'https://explorer.solana.com' 
    : `https://explorer.solana.com/?cluster=${network}`;
  
  const addressStr = typeof address === 'string' ? address : address.toBase58();
  return `${baseUrl}/address/${addressStr}`;
}

// Helper to get a PDA address for carbon credits
export async function deriveCarbonCreditAccount(
  creditId: string, 
  owner: PublicKey
): Promise<PublicKey> {
  const [accountPubkey] = await PublicKey.findProgramAddress(
    [
      Buffer.from('carbon_credit'),
      Buffer.from(creditId),
      owner.toBuffer()
    ],
    new PublicKey(CARBON_PROGRAM_ID)
  );
  return accountPubkey;
}

// Function to verify if a transaction is confirmed
export async function verifyTransaction(
  connection: Connection,
  signature: TransactionSignature,
  maxRetries = 5,
  retryInterval = 2000
): Promise<boolean> {
  let attempts = 0;

  while (attempts < maxRetries) {
    try {
      const status = await connection.getSignatureStatus(signature);
      
      if (status.value?.confirmationStatus === 'confirmed' || 
          status.value?.confirmationStatus === 'finalized') {
        return true;
      }
      
      // If still pending, wait and try again
      await new Promise(resolve => setTimeout(resolve, retryInterval));
      attempts++;
    } catch (error) {
      console.error('Error verifying transaction:', error);
      attempts++;
      
      // If there's an error, wait longer before retry
      await new Promise(resolve => setTimeout(resolve, retryInterval * 2));
    }
  }
  
  // If we've exhausted retries, do a final check
  try {
    const status = await connection.getSignatureStatus(signature);
    return !!(status.value?.confirmationStatus === 'confirmed' || 
             status.value?.confirmationStatus === 'finalized');
  } catch {
    return false;
  }
}

// Get transaction details for verification display
export async function getTransactionDetails(
  connection: Connection,
  signature: TransactionSignature
): Promise<{
  isSuccessful: boolean;
  blockTime: Date | null;
  slot: number;
  fee: number;
  confirmationStatus: string | null;
  rawTransaction: any;
} | null> {
  try {
    const transaction = await connection.getTransaction(signature);
    
    if (!transaction) {
      toast('Transaction not found on the blockchain');
      return null;
    }

    return {
      isSuccessful: transaction.meta?.err === null,
      blockTime: transaction.blockTime ? new Date(transaction.blockTime * 1000) : null,
      slot: transaction.slot,
      fee: transaction.meta?.fee ? transaction.meta.fee / LAMPORTS_PER_SOL : 0,
      confirmationStatus: transaction.meta ? 'confirmed' : null,
      rawTransaction: transaction
    };
  } catch (error) {
    console.error('Error getting transaction details:', error);
    toast.error('Failed to get transaction details');
    return null;
  }
}

// Request airdrop for test networks (devnet/testnet)
export async function requestAirdrop(
  connection: Connection,
  publicKey: PublicKey,
  network: 'devnet' | 'testnet'
): Promise<string | null> {
  if (network !== 'devnet' && network !== 'testnet') {
    toast.error('Airdrops only available on devnet or testnet');
    return null;
  }
  
  try {
    toast.loading('Requesting SOL airdrop...');
    const signature = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
    await connection.confirmTransaction(signature);
    toast.success('Received 1 SOL');
    return signature;
  } catch (error) {
    console.error('Airdrop error:', error);
    
    // Show more specific error message
    if (error instanceof Error && error.message.includes("429")) {
      toast.error('Airdrop limit reached. Please try again later or use the Solana faucet website.');
    } else {
      toast.error('Failed to request airdrop');
    }
    return null;
  }
}
