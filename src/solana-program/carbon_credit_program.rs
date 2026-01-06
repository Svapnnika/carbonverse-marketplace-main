
use borsh::{BorshDeserialize, BorshSerialize};
use solana_program::{
    account_info::{next_account_info, AccountInfo},
    entrypoint,
    entrypoint::ProgramResult,
    msg,
    program_error::ProgramError,
    pubkey::Pubkey,
    rent::Rent,
    sysvar::Sysvar,
};

// Define program ID
solana_program::declare_id!("CarbT1Po9So1arPPZfJyNXXL3nfrzjiZRQzwQDEpCqV");

// Instruction types
#[derive(BorshSerialize, BorshDeserialize, Debug, PartialEq)]
pub enum CarbonInstruction {
    // Purchase carbon credits
    Purchase { credit_id: String, quantity: u32, price_per_credit: u64 },
    // Mint new carbon credits
    Mint { project_id: String, quantity: u32, price: u64, category: String, verification_data: String },
    // Retire carbon credits
    Retire { credit_ids: Vec<String>, beneficiary: String, retirement_reason: String },
    // Transfer carbon credits
    Transfer { credit_id: String, quantity: u32, to_wallet: String },
}

// Carbon credit data structure
#[derive(BorshSerialize, BorshDeserialize, Debug)]
pub struct CarbonCredit {
    pub project_id: String,
    pub owner: Pubkey,
    pub quantity: u32,
    pub price: u64,
    pub category: String,
    pub is_retired: bool,
    pub verification_data: String,
    pub creation_date: i64,
}

// Program entry point
entrypoint!(process_instruction);

// Program logic
pub fn process_instruction(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    instruction_data: &[u8],
) -> ProgramResult {
    // Deserialize instruction data
    let instruction = CarbonInstruction::try_from_slice(instruction_data)
        .map_err(|_| ProgramError::InvalidInstructionData)?;
    
    match instruction {
        CarbonInstruction::Purchase { credit_id, quantity, price_per_credit } => {
            msg!("Instruction: Purchase Carbon Credits");
            process_purchase(program_id, accounts, credit_id, quantity, price_per_credit)
        },
        CarbonInstruction::Mint { project_id, quantity, price, category, verification_data } => {
            msg!("Instruction: Mint Carbon Credits");
            process_mint(program_id, accounts, project_id, quantity, price, category, verification_data)
        },
        CarbonInstruction::Retire { credit_ids, beneficiary, retirement_reason } => {
            msg!("Instruction: Retire Carbon Credits");
            process_retire(program_id, accounts, credit_ids, beneficiary, retirement_reason)
        },
        CarbonInstruction::Transfer { credit_id, quantity, to_wallet } => {
            msg!("Instruction: Transfer Carbon Credits");
            process_transfer(program_id, accounts, credit_id, quantity, to_wallet)
        },
    }
}

// Process purchase instruction
fn process_purchase(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    credit_id: String,
    quantity: u32,
    price_per_credit: u64,
) -> ProgramResult {
    let accounts_iter = &mut accounts.iter();
    
    // Get account info
    let buyer_account = next_account_info(accounts_iter)?;
    let treasury_account = next_account_info(accounts_iter)?;
    let credit_account = next_account_info(accounts_iter)?;
    
    // Verify account ownership
    if credit_account.owner != program_id {
        return Err(ProgramError::IncorrectProgramId);
    }
    
    // Verify buyer is signer
    if !buyer_account.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    
    // Load credit data
    let mut credit_data = CarbonCredit::try_from_slice(&credit_account.data.borrow())
        .map_err(|_| ProgramError::InvalidAccountData)?;
    
    // Verify enough credits available
    if credit_data.quantity < quantity {
        return Err(ProgramError::InsufficientFunds);
    }
    
    // Update credit data
    credit_data.quantity -= quantity;
    
    // Create new carbon credit for buyer
    let new_credit = CarbonCredit {
        project_id: credit_data.project_id.clone(),
        owner: *buyer_account.key,
        quantity,
        price: price_per_credit,
        category: credit_data.category.clone(),
        is_retired: false,
        verification_data: credit_data.verification_data.clone(),
        creation_date: solana_program::clock::Clock::get()?.unix_timestamp,
    };
    
    // Save data back to account
    credit_data.serialize(&mut *credit_account.data.borrow_mut())?;
    
    // Log success
    msg!("Purchase successful: {} credits at {} each", quantity, price_per_credit);
    
    Ok(())
}

// Process mint instruction
fn process_mint(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    project_id: String,
    quantity: u32,
    price: u64,
    category: String,
    verification_data: String,
) -> ProgramResult {
    let accounts_iter = &mut accounts.iter();
    
    // Get account info
    let minter_account = next_account_info(accounts_iter)?;
    let credit_account = next_account_info(accounts_iter)?;
    
    // Verify accounts
    if credit_account.owner != program_id {
        return Err(ProgramError::IncorrectProgramId);
    }
    
    if !minter_account.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    
    // Create new carbon credit
    let credit_data = CarbonCredit {
        project_id,n
        owner: *minter_account.key,
        quantity,
        price,
        category,
        is_retired: false,
        verification_data,
        creation_date: solana_program::clock::Clock::get()?.unix_timestamp,
    };
    
    // Save to account
    credit_data.serialize(&mut *credit_account.data.borrow_mut())?;
    
    // Log success
    msg!("Minted {} new carbon credits", quantity);
    
    Ok(())
}

// Process retire instruction
fn process_retire(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    credit_ids: Vec<String>,
    beneficiary: String,
    retirement_reason: String,
) -> ProgramResult {
    let accounts_iter = &mut accounts.iter();
    
    // Get owner account
    let owner_account = next_account_info(accounts_iter)?;
    
    // Verify owner signature
    if !owner_account.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    
    // Process each credit ID
    for _ in credit_ids.iter() {
        let credit_account = next_account_info(accounts_iter)?;
        
        // Verify account ownership
        if credit_account.owner != program_id {
            return Err(ProgramError::IncorrectProgramId);
        }
        
        // Load credit data
        let mut credit_data = CarbonCredit::try_from_slice(&credit_account.data.borrow())
            .map_err(|_| ProgramError::InvalidAccountData)?;
        
        // Verify credit ownership
        if credit_data.owner != *owner_account.key {
            return Err(ProgramError::IllegalOwner);
        }
        
        // Mark as retired
        credit_data.is_retired = true;
        
        // Save data
        credit_data.serialize(&mut *credit_account.data.borrow_mut())?;
    }
    
    // Log success with beneficiary and reason
    msg!("Retired {} carbon credits for beneficiary: {}", credit_ids.len(), beneficiary);
    msg!("Retirement reason: {}", retirement_reason);
    
    Ok(())
}

// Process transfer instruction
fn process_transfer(
    program_id: &Pubkey,
    accounts: &[AccountInfo],
    credit_id: String,
    quantity: u32,
    to_wallet: String,
) -> ProgramResult {
    let accounts_iter = &mut accounts.iter();
    
    // Get accounts
    let from_account = next_account_info(accounts_iter)?;
    let to_account = next_account_info(accounts_iter)?;
    let credit_account = next_account_info(accounts_iter)?;
    
    // Verify accounts
    if !from_account.is_signer {
        return Err(ProgramError::MissingRequiredSignature);
    }
    
    if credit_account.owner != program_id {
        return Err(ProgramError::IncorrectProgramId);
    }
    
    // Load credit data
    let mut credit_data = CarbonCredit::try_from_slice(&credit_account.data.borrow())
        .map_err(|_| ProgramError::InvalidAccountData)?;
    
    // Verify ownership
    if credit_data.owner != *from_account.key {
        return Err(ProgramError::IllegalOwner);
    }
    
    // Verify not retired
    if credit_data.is_retired {
        return Err(ProgramError::InvalidAccountData);
    }
    
    // Verify quantity
    if credit_data.quantity < quantity {
        return Err(ProgramError::InsufficientFunds);
    }
    
    // Update quantity
    credit_data.quantity -= quantity;
    
    // Save data
    credit_data.serialize(&mut *credit_account.data.borrow_mut())?;
    
    // Create new credit for recipient
    // (In a real implementation, this would create or update a different account)
    
    // Log success
    msg!("Transferred {} carbon credits to {}", quantity, to_wallet);
    
    Ok(())
}
