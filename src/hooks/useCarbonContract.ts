import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { 
  PublicKey, 
  Transaction, 
  SystemProgram, 
  LAMPORTS_PER_SOL, 
  TransactionInstruction,
  Keypair,
  AccountMeta
} from '@solana/web3.js';
import { useState, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useSolanaWallet } from './useSolanaWallet';
import * as borsh from 'borsh';

// Program ID for our deployed Carbon Credit program
const CARBON_PROGRAM_ID = new PublicKey('CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV');
const CARBON_TREASURY = new PublicKey('CTAVKGt1mpB8fNP3WxT18THzrhj4KdJYnpbDJ7JcM5e8');

// Instruction types for our program (must match the Rust program enum)
enum CarbonInstructionType {
  Purchase = 0,
  Mint = 1,
  Retire = 2,
  Transfer = 3,
}

// Borsh class for Purchase instruction
class PurchaseInstructionData {
  instruction: number;
  credit_id: string;
  quantity: number;
  price_per_credit: number;

  constructor(props: { credit_id: string; quantity: number; price_per_credit: number }) {
    this.instruction = CarbonInstructionType.Purchase;
    this.credit_id = props.credit_id;
    this.quantity = props.quantity;
    this.price_per_credit = props.price_per_credit;
  }
}

// Borsh class for Mint instruction
class MintInstructionData {
  instruction: number;
  project_id: string;
  quantity: number;
  price: number;
  category: string;
  verification_data: string;

  constructor(props: { project_id: string; quantity: number; price: number; category: string; verification_data: string }) {
    this.instruction = CarbonInstructionType.Mint;
    this.project_id = props.project_id;
    this.quantity = props.quantity;
    this.price = props.price;
    this.category = props.category;
    this.verification_data = props.verification_data;
  }
}

// Borsh class for Retire instruction
class RetireInstructionData {
  instruction: number;
  credit_ids: string[];
  beneficiary: string;
  retirement_reason: string;

  constructor(props: { credit_ids: string[]; beneficiary: string; retirement_reason: string }) {
    this.instruction = CarbonInstructionType.Retire;
    this.credit_ids = props.credit_ids;
    this.beneficiary = props.beneficiary;
    this.retirement_reason = props.retirement_reason;
  }
}

// Borsh class for Transfer instruction
class TransferInstructionData {
  instruction: number;
  credit_id: string;
  quantity: number;
  to_wallet: string;

  constructor(props: { credit_id: string; quantity: number; to_wallet: string }) {
    this.instruction = CarbonInstructionType.Transfer;
    this.credit_id = props.credit_id;
    this.quantity = props.quantity;
    this.to_wallet = props.to_wallet;
  }
}

// Define Borsh schemas for serialization
const PurchaseSchema = new Map([
  [PurchaseInstructionData, {
    kind: 'struct',
    fields: [
      ['instruction', 'u8'],
      ['credit_id', 'string'],
      ['quantity', 'u32'],
      ['price_per_credit', 'u64']
    ]
  }]
]);

const MintSchema = new Map([
  [MintInstructionData, {
    kind: 'struct',
    fields: [
      ['instruction', 'u8'],
      ['project_id', 'string'],
      ['quantity', 'u32'],
      ['price', 'u64'],
      ['category', 'string'],
      ['verification_data', 'string']
    ]
  }]
]);

const RetireSchema = new Map([
  [RetireInstructionData, {
    kind: 'struct',
    fields: [
      ['instruction', 'u8'],
      ['credit_ids', ['string']],
      ['beneficiary', 'string'],
      ['retirement_reason', 'string']
    ]
  }]
]);

const TransferSchema = new Map([
  [TransferInstructionData, {
    kind: 'struct',
    fields: [
      ['instruction', 'u8'],
      ['credit_id', 'string'],
      ['quantity', 'u32'],
      ['to_wallet', 'string']
    ]
  }]
]);

// Helper function to serialize data using borsh
function serializeInstructionData(dataClass: any, data: any, schema: any): Buffer {
  const instance = new dataClass(data);
  const serializedData = borsh.serialize(schema, instance);
  return Buffer.from(serializedData);
}

// Main hook for interacting with our Carbon Credit Solana program
export function useCarbonContract() {
  const { connection } = useConnection();
  const { publicKey, sendTransaction, signTransaction } = useWallet();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [lastTransaction, setLastTransaction] = useState<string | null>(null);

  // Function to derive PDA account for storing carbon credit data
  const deriveCarbonCreditAccount = useCallback(async (creditId: string, owner: PublicKey) => {
    const [accountPubkey] = await PublicKey.findProgramAddress(
      [
        Buffer.from('carbon_credit'),
        Buffer.from(creditId),
        owner.toBuffer()
      ],
      CARBON_PROGRAM_ID
    );
    return accountPubkey;
  }, []);

  // Purchase carbon credits
  const purchaseCredit = useCallback(async (
    creditId: string,
    quantity: number,
    pricePerCredit: number
  ) => {
    if (!publicKey || !signTransaction) {
      toast({
        title: "Error",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return null;
    }

    setIsLoading(true);

    try {
      // Calculate payment amount
      const paymentAmount = quantity * pricePerCredit * LAMPORTS_PER_SOL;

      // Derive program account to store this purchase
      const creditAccount = await deriveCarbonCreditAccount(creditId, publicKey);
      
      // Create transaction instruction for transferring SOL
      const transferInstruction = SystemProgram.transfer({
        fromPubkey: publicKey,
        toPubkey: CARBON_TREASURY,
        lamports: paymentAmount,
      });

      // Create instruction data
      const instructionData = serializeInstructionData(
        PurchaseInstructionData,
        {
          credit_id: creditId,
          quantity,
          price_per_credit: pricePerCredit
        },
        PurchaseSchema
      );

      // Create instruction for calling our program
      const purchaseInstruction = new TransactionInstruction({
        keys: [
          { pubkey: publicKey, isSigner: true, isWritable: true },
          { pubkey: CARBON_TREASURY, isSigner: false, isWritable: true },
          { pubkey: creditAccount, isSigner: false, isWritable: true },
        ],
        programId: CARBON_PROGRAM_ID,
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction()
        .add(transferInstruction)
        .add(purchaseInstruction);

      const signature = await sendTransaction(transaction, connection);
      const confirmation = await connection.confirmTransaction(signature, 'confirmed');

      if (confirmation.value.err) {
        throw new Error('Transaction confirmed but failed');
      }

      // Store the transaction signature for later verification
      setLastTransaction(signature);

      toast({
        title: "Purchase Successful",
        description: `Purchased ${quantity} carbon credits. Tx: ${signature.slice(0, 8)}...`,
      });

      return signature;
    } catch (error) {
      console.error('Purchase error:', error);
      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, signTransaction, connection, deriveCarbonCreditAccount, toast]);

  // Mint new carbon credits (for project owners)
  const mintNewCredits = useCallback(async (
    projectId: string,
    quantity: number,
    price: number,
    category: string,
    verificationData: string
  ) => {
    if (!publicKey || !signTransaction) {
      toast({
        title: "Error",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return null;
    }

    setIsLoading(true);

    try {
      // Generate a new account to store the credit data
      const creditKeypair = Keypair.generate();
      const creditAccount = creditKeypair.publicKey;
      
      // Calculate space needed for the account
      // This is a simplification - in a real implementation, calculate exact space needed
      const space = 1000; 
      
      // Calculate minimum balance for rent exemption
      const rentExemptionAmount = await connection.getMinimumBalanceForRentExemption(space);
      
      // Create account creation instruction
      const createAccountInstruction = SystemProgram.createAccount({
        fromPubkey: publicKey,
        newAccountPubkey: creditAccount,
        lamports: rentExemptionAmount,
        space,
        programId: CARBON_PROGRAM_ID
      });

      // Create instruction data
      const instructionData = serializeInstructionData(
        MintInstructionData,
        {
          project_id: projectId,
          quantity,
          price,
          category,
          verification_data: verificationData
        },
        MintSchema
      );

      // Create instruction for calling our program
      const mintInstruction = new TransactionInstruction({
        keys: [
          { pubkey: publicKey, isSigner: true, isWritable: true },
          { pubkey: creditAccount, isSigner: true, isWritable: true },
        ],
        programId: CARBON_PROGRAM_ID,
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction()
        .add(createAccountInstruction)
        .add(mintInstruction);
      
      // This requires offline signing because we need to sign with the creditKeypair too
      transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
      transaction.feePayer = publicKey;
      transaction.partialSign(creditKeypair);
      
      const signedTx = await signTransaction(transaction);
      const signature = await connection.sendRawTransaction(signedTx.serialize());
      await connection.confirmTransaction(signature, 'confirmed');

      toast({
        title: "Credits Minted",
        description: `Successfully minted ${quantity} new carbon credits`,
      });

      return signature;
    } catch (error) {
      console.error('Minting error:', error);
      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, signTransaction, connection, toast]);

  // Retire carbon credits
  const retireCredits = useCallback(async (
    creditIds: string[],
    beneficiary: string,
    retirementReason: string
  ) => {
    if (!publicKey || !signTransaction) {
      toast({
        title: "Error",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return { success: false };
    }

    setIsLoading(true);

    try {
      // Generate account keys for each credit
      const creditAccounts = await Promise.all(
        creditIds.map(id => deriveCarbonCreditAccount(id, publicKey))
      );
      
      // Create instruction data
      const instructionData = serializeInstructionData(
        RetireInstructionData,
        {
          credit_ids: creditIds,
          beneficiary,
          retirement_reason: retirementReason
        },
        RetireSchema
      );

      // Prepare account metas (the first is the owner, followed by all credit accounts)
      const keys: AccountMeta[] = [
        { pubkey: publicKey, isSigner: true, isWritable: true },
        ...creditAccounts.map(pubkey => (
          { pubkey, isSigner: false, isWritable: true }
        ))
      ];

      // Create instruction for calling our program
      const retireInstruction = new TransactionInstruction({
        keys,
        programId: CARBON_PROGRAM_ID,
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction().add(retireInstruction);
      const signature = await sendTransaction(transaction, connection);
      await connection.confirmTransaction(signature, 'confirmed');

      toast({
        title: "Credits Retired",
        description: `Successfully retired ${creditIds.length} carbon credits`,
      });

      return {
        success: true,
        transactionId: signature,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Retirement error:', error);
      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
      return { success: false };
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, signTransaction, connection, deriveCarbonCreditAccount, toast]);

  // Transfer carbon credits
  const transferCredits = useCallback(async (
    creditId: string,
    quantity: number,
    recipientAddress: string
  ) => {
    if (!publicKey || !signTransaction) {
      toast({
        title: "Error",
        description: "Please connect your wallet first",
        variant: "destructive",
      });
      return null;
    }

    setIsLoading(true);

    try {
      // Convert recipient address to PublicKey
      const recipientPubkey = new PublicKey(recipientAddress);
      
      // Derive account for this credit
      const creditAccount = await deriveCarbonCreditAccount(creditId, publicKey);
      
      // Create instruction data
      const instructionData = serializeInstructionData(
        TransferInstructionData,
        {
          credit_id: creditId,
          quantity,
          to_wallet: recipientAddress
        },
        TransferSchema
      );

      // Create instruction for calling our program
      const transferInstruction = new TransactionInstruction({
        keys: [
          { pubkey: publicKey, isSigner: true, isWritable: true },
          { pubkey: recipientPubkey, isSigner: false, isWritable: true },
          { pubkey: creditAccount, isSigner: false, isWritable: true },
        ],
        programId: CARBON_PROGRAM_ID,
        data: instructionData,
      });

      // Create and send transaction
      const transaction = new Transaction().add(transferInstruction);
      const signature = await sendTransaction(transaction, connection);
      await connection.confirmTransaction(signature, 'confirmed');

      toast({
        title: "Transfer Successful",
        description: `Transferred ${quantity} carbon credits to ${recipientAddress.slice(0, 8)}...`,
      });

      return signature;
    } catch (error) {
      console.error('Transfer error:', error);
      toast({
        title: "Transaction Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [publicKey, signTransaction, connection, deriveCarbonCreditAccount, toast]);

  // Add a new function to verify a transaction on the blockchain
  const verifyTransaction = useCallback(async (signature: string) => {
    if (!connection) {
      toast({
        title: "Error",
        description: "No connection to Solana network",
        variant: "destructive",
      });
      return null;
    }

    try {
      const transaction = await connection.getTransaction(signature);
      
      if (!transaction) {
        toast({
          title: "Verification Failed",
          description: "Transaction not found on the blockchain",
          variant: "destructive",
        });
        return null;
      }

      // Extract transaction details
      const blockTime = transaction.blockTime 
        ? new Date(transaction.blockTime * 1000) 
        : null;
      
      const fee = transaction.meta?.fee 
        ? transaction.meta.fee / LAMPORTS_PER_SOL 
        : 0;

      // Check if the transaction was successful
      const isSuccessful = transaction.meta?.err === null;

      return {
        signature,
        blockTime,
        slot: transaction.slot,
        fee,
        isSuccessful,
        rawTransaction: transaction
      };
    } catch (error) {
      console.error('Verification error:', error);
      toast({
        title: "Verification Failed",
        description: error instanceof Error ? error.message : "Unknown error occurred",
        variant: "destructive",
      });
      return null;
    }
  }, [connection, toast]);

  return {
    purchaseCredit,
    mintNewCredits,
    retireCredits,
    transferCredits,
    verifyTransaction,
    lastTransaction,
    isLoading
  };
}
