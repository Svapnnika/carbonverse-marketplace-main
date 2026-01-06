
# Carbon Credit Solana Program

This directory contains the Solana program (smart contract) for the Carbon Credit platform. This program handles the core functionality of the platform including:

- Purchasing carbon credits
- Minting new carbon credits
- Retiring carbon credits
- Transferring carbon credits between wallets

## Deployment Instructions

To deploy this program to the Solana blockchain:

1. **Install Solana CLI Tools**

```bash
sh -c "$(curl -sSfL https://release.solana.com/v1.17.7/install)"
```

2. **Set up Solana Config**

```bash
solana config set --url devnet  # For testing
# solana config set --url mainnet-beta  # For production
```

3. **Create a Keypair**

```bash
solana-keygen new -o program-keypair.json
```

4. **Build the Program**

```bash
cargo build-bpf
```

5. **Deploy the Program**

```bash
solana program deploy ./target/deploy/carbon_credit_program.so
```

6. **Update Program ID**

After deploying, update the `CARBON_PROGRAM_ID` in the frontend code (`src/hooks/useCarbonContract.ts`) with the actual deployed program ID.

## Testing the Program

You can test the program on the Solana devnet:

```bash
# Airdrop some SOL to your wallet for testing
solana airdrop 2

# Create test accounts
solana-keygen new -o test-buyer.json
solana-keygen new -o test-treasury.json

# Run test transactions
# (Example scripts would be provided in a real implementation)
```

## Security Considerations

- This program handles financial transactions and should be thoroughly audited before production use
- Ensure proper access controls are in place
- Consider formal verification of critical code paths
- Keep private keys secure and never commit them to version control

## Program Structure

- `carbon_credit_program.rs`: The main program code
- The program uses Borsh for serialization/deserialization
- Each instruction (Purchase, Mint, Retire, Transfer) has its own handler function
- Data for carbon credits is stored in program-derived accounts (PDAs)

## Integration with Frontend

The frontend interacts with this program using:

- `useCarbonContract.ts`: A React hook that provides methods to call the program
- Web3.js for transaction creation and submission
- Wallet adapters for signing transactions
