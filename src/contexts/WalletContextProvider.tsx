
import { FC, ReactNode, createContext, useContext, useMemo, useState } from 'react';
import { ConnectionProvider, WalletProvider } from '@solana/wallet-adapter-react';
import { WalletAdapterNetwork } from '@solana/wallet-adapter-base';
import { 
  PhantomWalletAdapter,
  SolflareWalletAdapter,
  Coin98WalletAdapter,
  LedgerWalletAdapter,
  TorusWalletAdapter,
} from '@solana/wallet-adapter-wallets';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { Connection } from '@solana/web3.js';
import { DEFAULT_NETWORK, SOLANA_ENDPOINTS } from '@/lib/blockchain';

// Import the CSS file directly
import '@solana/wallet-adapter-react-ui/styles.css';

type NetworkType = 'mainnet-beta' | 'devnet' | 'testnet';

interface WalletContextState {
  network: NetworkType;
  setNetwork: (network: NetworkType) => void;
  connection: Connection;
}

const WalletContext = createContext<WalletContextState | null>(null);

export const useWalletContext = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error('useWalletContext must be used within a WalletContextProvider');
  }
  return context;
};

interface Props {
  children: ReactNode;
}

export const WalletContextProvider: FC<Props> = ({ children }) => {
  // Default to Devnet for MVP development
  const [networkType, setNetworkType] = useState<NetworkType>(DEFAULT_NETWORK as NetworkType);
  
  // Convert network type to WalletAdapterNetwork
  const network = useMemo(() => {
    if (networkType === 'mainnet-beta') return WalletAdapterNetwork.Mainnet;
    if (networkType === 'testnet') return WalletAdapterNetwork.Testnet;
    return WalletAdapterNetwork.Devnet;
  }, [networkType]);
  
  // Generate endpoint URL based on selected network
  const endpoint = useMemo(() => {
    // Use our custom endpoints for more reliable connections
    return SOLANA_ENDPOINTS[networkType];
  }, [networkType]);
  
  // Create connection object
  const connection = useMemo(() => new Connection(endpoint), [endpoint]);
  
  // Include popular wallet adapters
  const wallets = useMemo(
    () => [
      new PhantomWalletAdapter(),
      new SolflareWalletAdapter(),
      new Coin98WalletAdapter(),
      new LedgerWalletAdapter(),
      new TorusWalletAdapter(),
    ],
    []
  );

  // Create context value with network state and setter
  const contextValue = useMemo(() => ({
    network: networkType,
    setNetwork: setNetworkType,
    connection,
  }), [networkType, connection]);

  return (
    <WalletContext.Provider value={contextValue}>
      <ConnectionProvider endpoint={endpoint}>
        <WalletProvider wallets={wallets} autoConnect>
          <WalletModalProvider>
            {children}
          </WalletModalProvider>
        </WalletProvider>
      </ConnectionProvider>
    </WalletContext.Provider>
  );
};
