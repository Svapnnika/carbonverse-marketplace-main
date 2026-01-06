
import React from 'react';
import { CarbonCredit, PurchasedCredit } from '@/types/carbon';
import { formatPrice, formatDate } from '@/lib/utils';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Link } from 'react-router-dom';

interface PurchasedCreditsTableProps {
  credits: PurchasedCredit[];
}

const PurchasedCreditsTable = ({ credits }: PurchasedCreditsTableProps) => {
  
  const handleRetire = (creditId: string, quantity: number) => {
    toast({
      title: "Credits Retired",
      description: `Successfully retired ${quantity} carbon credits.`
    });
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {credits.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-6 text-muted-foreground">
                No carbon credits purchased yet
              </TableCell>
            </TableRow>
          ) : (
            credits.map((credit) => (
              <TableRow key={credit.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <img 
                      src={credit.imageUrl} 
                      alt={credit.name}
                      className="w-10 h-10 rounded object-cover"
                    />
                    <div>
                      <div className="font-medium">{credit.name}</div>
                      <div className="text-xs text-muted-foreground">{credit.category}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{formatDate(credit.purchaseDate)}</TableCell>
                <TableCell>{credit.quantity} tCO₂e</TableCell>
                <TableCell>{formatPrice(credit.price)}</TableCell>
                <TableCell>
                  <Badge 
                    variant={credit.status === "Active" ? "outline" : "secondary"}
                    className={credit.status === "Retired" ? "bg-primary/20 text-primary border-primary/30" : ""}
                  >
                    {credit.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Link to={`/credit/${credit.creditId}`}>
                      <Button variant="outline" size="sm">View</Button>
                    </Link>
                    {credit.status === "Active" && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleRetire(credit.id, credit.quantity)}
                      >
                        Retire
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default PurchasedCreditsTable;
