
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useWalletContext } from "@/contexts/WalletContextProvider";
import { Globe, ChevronDown, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export function NetworkSelector() {
  const { network, setNetwork } = useWalletContext();
  const [isOpen, setIsOpen] = useState(false);

  const networkLabels = {
    'devnet': 'Devnet (Recommended)',
    'testnet': 'Testnet',
    'mainnet-beta': 'Mainnet'
  };

  const handleNetworkChange = (newNetwork: 'devnet' | 'testnet' | 'mainnet-beta') => {
    if (network !== newNetwork) {
      // Warning for mainnet since this is an MVP
      if (newNetwork === 'mainnet-beta') {
        toast.warning('Warning: This is an MVP and not recommended for mainnet use');
      }
      
      setNetwork(newNetwork);
      toast.success(`Switched to Solana ${networkLabels[newNetwork]}`);
    }
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 px-3">
          <Globe className="mr-2 h-4 w-4" />
          <span>{network === 'devnet' ? 'Devnet' : network === 'testnet' ? 'Testnet' : 'Mainnet'}</span>
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem 
          onClick={() => handleNetworkChange('devnet')}
          className="flex justify-between"
        >
          <div className="flex items-center gap-2">
            <span>Devnet</span>
            {network === 'devnet' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleNetworkChange('testnet')}
          className="flex justify-between"
        >
          <div className="flex items-center gap-2">
            <span>Testnet</span>
            {network === 'testnet' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
          </div>
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={() => handleNetworkChange('mainnet-beta')}
          className="flex justify-between"
        >
          <div className="flex items-center gap-2">
            <span>Mainnet </span>
            {network === 'mainnet-beta' && <CheckCircle2 className="h-4 w-4 text-green-500" />}
          </div>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default NetworkSelector;
