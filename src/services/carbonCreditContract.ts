
import { 
  Connection, 
  PublicKey, 
  Transaction, 
  SystemProgram, 
  sendAndConfirmTransaction,
  TransactionInstruction,
  LAMPORTS_PER_SOL
} from '@solana/web3.js';
import { toast } from 'sonner';
import * as borsh from 'borsh';

// Program ID for the carbon credit system on Solana testnet
const CARBON_PROGRAM_ID = new PublicKey('CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV');
const CARBON_TREASURY = new PublicKey('CTAVKGt1mpB8fNP3WxT18THzrhj4KdJYnpbDJ7JcM5e8');

// Define instruction types for our program
enum CarbonInstructionType {
  Purchase = 0,
  Mint = 1,
  Retire = 2,
  Transfer = 3,
}

// Borsh class definitions for serializing data
class CarbonPurchaseData {
  creditId: string;
  quantity: number;
  pricePerCredit: number;

  constructor(props: { creditId: string; quantity: number; pricePerCredit: number }) {
    this.creditId = props.creditId;
    this.quantity = props.quantity;
    this.pricePerCredit = props.pricePerCredit;
  }
}

class CarbonMintData {
  projectId: string;
  quantity: number;
  price: number;
  category: string;
  verificationData: string;

  constructor(props: { projectId: string; quantity: number; price: number; category: string; verificationData: string }) {
    this.projectId = props.projectId;
    this.quantity = props.quantity;
    this.price = props.price;
    this.category = props.category;
    this.verificationData = props.verificationData;
  }
}

class CarbonRetireData {
  creditIds: string[];
  beneficiary: string;
  retirementReason: string;

  constructor(props: { creditIds: string[]; beneficiary: string; retirementReason: string }) {
    this.creditIds = props.creditIds;
    this.beneficiary = props.beneficiary;
    this.retirementReason = props.retirementReason;
  }
}

class CarbonTransferData {
  creditId: string;
  quantity: number;
  toWallet: string;

  constructor(props: { creditId: string; quantity: number; toWallet: string }) {
    this.creditId = props.creditId;
    this.quantity = props.quantity;
    this.toWallet = props.toWallet;
  }
}

// Define Borsh schemas for serialization
const PurchaseSchema = new Map([
  [CarbonPurchaseData, {
    kind: 'struct',
    fields: [
      ['creditId', 'string'],
      ['quantity', 'u32'],
      ['pricePerCredit', 'u64']
    ]
  }]
]);

const MintSchema = new Map([
  [CarbonMintData, {
    kind: 'struct',
    fields: [
      ['projectId', 'string'],
      ['quantity', 'u32'],
      ['price', 'u64'],
      ['category', 'string'],
      ['verificationData', 'string']
    ]
  }]
]);

const RetireSchema = new Map([
  [CarbonRetireData, {
    kind: 'struct',
    fields: [
      ['creditIds', ['string']],
      ['beneficiary', 'string'],
      ['retirementReason', 'string']
    ]
  }]
]);

const TransferSchema = new Map([
  [CarbonTransferData, {
    kind: 'struct',
    fields: [
      ['creditId', 'string'],
      ['quantity', 'u32'],
      ['toWallet', 'string']
    ]
  }]
]);

export interface PurchaseTransactionParams {
  buyerWallet: PublicKey;
  creditId: string;
  quantity: number;
  pricePerCredit: number;
}

export interface MintCreditParams {
  projectId: string;
  quantity: number;
  price: number;
  category: string;
  verificationData: string;
}

export interface RetireCreditParams {
  ownerWallet: PublicKey;
  creditIds: string[];
  beneficiary?: string;
  retirementReason?: string;
}

export interface TransferCreditParams {
  fromWallet: PublicKey;
  toWallet: PublicKey;
  creditId: string;
  quantity: number;
}

// Helper functions for serialization
function serializeData(dataClass: any, data: any, schema: any): Buffer {
  const instance = new dataClass(data);
  const serializedData = borsh.serialize(schema, instance);
  return Buffer.from(serializedData);
}

// This service interfaces with the Solana program for carbon credits
export const CarbonCreditContract = {
  // Purchase carbon credits
  async purchaseCredit(
    connection: Connection, 
    signTransaction: ((transaction: Transaction) => Promise<Transaction>) | undefined,
    params: PurchaseTransactionParams
  ) {
    if (!signTransaction) {
      toast.error('Wallet connection does not support signing transactions');
      return false;
    }

    try {
      toast.loading('Creating purchase transaction...');
      
      // Calculate payment amount in lamports
      const paymentAmount = params.quantity * params.pricePerCredit * LAMPORTS_PER_SOL;
      
      // Serialize the purchase data
      const purchaseData = {
        creditId: params.creditId,
        quantity: params.quantity,
        pricePerCredit: params.pricePerCredit
      };
      
      const serializedData = serializeData(CarbonPurchaseData, purchaseData, PurchaseSchema);
      
      // Create a buffer for the instruction
      const instructionBuffer = Buffer.alloc(serializedData.length + 1);
      instructionBuffer[0] = CarbonInstructionType.Purchase; // Instruction type
      serializedData.copy(instructionBuffer, 1);
      
      // Create the transaction
      const transaction = new Transaction().add(
        // Transfer SOL to treasury account
        SystemProgram.transfer({
          fromPubkey: params.buyerWallet,
          toPubkey: CARBON_TREASURY,
          lamports: paymentAmount,
        }),
        // Call the carbon credit program
        new TransactionInstruction({
          keys: [
            { pubkey: params.buyerWallet, isSigner: true, isWritable: true },
            { pubkey: CARBON_TREASURY, isSigner: false, isWritable: true },
          ],
          programId: CARBON_PROGRAM_ID,
          data: instructionBuffer,
        })
      );
      
      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = params.buyerWallet;
      
      // Sign and send transaction
      const signedTransaction = await signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(txid);
      
      toast.success('Carbon credits purchased successfully!');
      console.log('Transaction ID:', txid);
      return txid;
    } catch (error) {
      console.error('Purchase error:', error);
      toast.error('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return false;
    }
  },

  // Mint new carbon credits (for project owners)
  async mintNewCredits(
    connection: Connection,
    signTransaction: ((transaction: Transaction) => Promise<Transaction>) | undefined,
    walletPublicKey: PublicKey,
    params: MintCreditParams
  ) {
    if (!signTransaction) {
      toast.error('Wallet connection does not support signing transactions');
      return false;
    }

    try {
      toast.loading('Creating minting transaction...');
      
      // Serialize the mint data
      const mintData = {
        projectId: params.projectId,
        quantity: params.quantity,
        price: params.price,
        category: params.category,
        verificationData: params.verificationData
      };
      
      const serializedData = serializeData(CarbonMintData, mintData, MintSchema);
      
      // Create a buffer for the instruction
      const instructionBuffer = Buffer.alloc(serializedData.length + 1);
      instructionBuffer[0] = CarbonInstructionType.Mint; // Instruction type
      serializedData.copy(instructionBuffer, 1);
      
      // Get the user's public key (must be the project owner or verifier)
      if (!walletPublicKey) {
        toast.error('Wallet not connected');
        return false;
      }
      
      // Create the transaction
      const transaction = new Transaction().add(
        new TransactionInstruction({
          keys: [
            { pubkey: walletPublicKey, isSigner: true, isWritable: true },
            { pubkey: CARBON_TREASURY, isSigner: false, isWritable: true },
          ],
          programId: CARBON_PROGRAM_ID,
          data: instructionBuffer,
        })
      );
      
      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = walletPublicKey;
      
      // Sign and send transaction
      const signedTransaction = await signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(txid);
      
      toast.success('Carbon credits minted successfully!');
      console.log('Transaction ID:', txid);
      return txid;
    } catch (error) {
      console.error('Minting error:', error);
      toast.error('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return false;
    }
  },

  // Retire carbon credits
  async retireCredits(
    connection: Connection,
    signTransaction: ((transaction: Transaction) => Promise<Transaction>) | undefined,
    params: RetireCreditParams
  ) {
    if (!signTransaction) {
      toast.error('Wallet connection does not support signing transactions');
      return { success: false };
    }

    try {
      toast.loading('Creating retirement transaction...');
      
      // Serialize the retire data
      const retireData = {
        creditIds: params.creditIds,
        beneficiary: params.beneficiary || '',
        retirementReason: params.retirementReason || ''
      };
      
      const serializedData = serializeData(CarbonRetireData, retireData, RetireSchema);
      
      // Create a buffer for the instruction
      const instructionBuffer = Buffer.alloc(serializedData.length + 1);
      instructionBuffer[0] = CarbonInstructionType.Retire; // Instruction type
      serializedData.copy(instructionBuffer, 1);
      
      // Create the transaction
      const transaction = new Transaction().add(
        new TransactionInstruction({
          keys: [
            { pubkey: params.ownerWallet, isSigner: true, isWritable: true },
          ],
          programId: CARBON_PROGRAM_ID,
          data: instructionBuffer,
        })
      );
      
      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = params.ownerWallet;
      
      // Sign and send transaction
      const signedTransaction = await signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(txid);
      
      toast.success(`Successfully retired ${params.creditIds.length} carbon credits`);
      console.log('Transaction ID:', txid);
      
      return {
        success: true,
        transactionId: txid,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Retirement error:', error);
      toast.error('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return { success: false };
    }
  },

  // Transfer carbon credits to another wallet
  async transferCredits(
    connection: Connection,
    signTransaction: ((transaction: Transaction) => Promise<Transaction>) | undefined,
    params: TransferCreditParams
  ) {
    if (!signTransaction) {
      toast.error('Wallet connection does not support signing transactions');
      return false;
    }

    try {
      toast.loading('Creating transfer transaction...');
      
      // Serialize the transfer data
      const transferData = {
        creditId: params.creditId,
        quantity: params.quantity,
        toWallet: params.toWallet.toBase58()
      };
      
      const serializedData = serializeData(CarbonTransferData, transferData, TransferSchema);
      
      // Create a buffer for the instruction
      const instructionBuffer = Buffer.alloc(serializedData.length + 1);
      instructionBuffer[0] = CarbonInstructionType.Transfer; // Instruction type
      serializedData.copy(instructionBuffer, 1);
      
      // Create the transaction
      const transaction = new Transaction().add(
        new TransactionInstruction({
          keys: [
            { pubkey: params.fromWallet, isSigner: true, isWritable: true },
            { pubkey: params.toWallet, isSigner: false, isWritable: true },
          ],
          programId: CARBON_PROGRAM_ID,
          data: instructionBuffer,
        })
      );
      
      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockhash;
      transaction.feePayer = params.fromWallet;
      
      // Sign and send transaction
      const signedTransaction = await signTransaction(transaction);
      const txid = await connection.sendRawTransaction(signedTransaction.serialize());
      
      // Confirm transaction
      await connection.confirmTransaction(txid);
      
      toast.success(`Successfully transferred ${params.quantity} carbon credits`);
      console.log('Transaction ID:', txid);
      return txid;
    } catch (error) {
      console.error('Transfer error:', error);
      toast.error('Transaction failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
      return false;
    }
  },

  // Get carbon credit data from the blockchain
  async getCreditData(connection: Connection, creditId: string) {
    try {
      // In a real implementation, this would query the Solana program for data
      // about the specific carbon credit
      
      // For now, returning mock data
      return {
        id: creditId,
        totalSupply: 1000,
        availableSupply: 500,
        price: 0.05,
        lastTradePrice: 0.045,
        owner: 'Project XYZ',
        vintage: '2023',
        carbonStandard: 'VCS',
        projectLocation: 'Brazil',
        projectType: 'Forestry',
        verificationStatus: 'Verified',
        verificationDate: '2023-09-15',
        metadata: {
          description: 'Forest conservation project in the Amazon',
          sdgs: ['Climate Action', 'Life on Land', 'Partnerships for the Goals'],
          additionalCertifications: ['CCBS Gold Level']
        }
      };
    } catch (error) {
      console.error('Error fetching credit data:', error);
      return null;
    }
  },

  // Get market statistics
  async getMarketStats(connection: Connection) {
    try {
      // In a real implementation, this would query the Solana program for
      // market-wide statistics about carbon credits
      
      // For now, returning mock data
      return {
        totalCreditsIssued: 1500000,
        totalCreditsRetired: 750000,
        averagePrice: 0.062,
        popularCategories: [
          { category: 'Forestry', percentage: 45 },
          { category: 'Renewable Energy', percentage: 30 },
          { category: 'Blue Carbon', percentage: 15 },
          { category: 'Waste Management', percentage: 10 }
        ],
        weeklyTradingVolume: 250000,
        priceChange: {
          day: 2.5,
          week: -1.2,
          month: 5.7
        }
      };
    } catch (error) {
      console.error('Error fetching market stats:', error);
      return null;
    }
  },
  
  // Verify the authenticity of a carbon credit on the blockchain
  async verifyCreditAuthenticity(connection: Connection, creditId: string) {
    try {
      // This would query the blockchain to verify that a credit exists and is valid
      // Returns verification data including certification details
      
      // Simulating a blockchain query with a delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return {
        isAuthentic: true,
        issuer: "Verra",
        certificationNumber: "VCS-" + Math.floor(Math.random() * 10000),
        verificationDate: "2023-05-12",
        verificationBody: "SCS Global Services",
        methodologyUsed: "VM0015",
        blockchainTimestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Error verifying credit:', error);
      return {
        isAuthentic: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }
};
