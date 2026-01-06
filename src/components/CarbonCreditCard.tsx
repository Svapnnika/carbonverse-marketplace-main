
import React from 'react';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { formatPrice } from '@/lib/utils';
import { MapPin, TreePine } from 'lucide-react';
import { CarbonCredit } from '@/types/carbon';

interface CarbonCreditCardProps {
  credit: CarbonCredit;
  featured?: boolean;
}

const CarbonCreditCard = ({ credit, featured = false }: CarbonCreditCardProps) => {
  return (
    <Card className={`overflow-hidden card-hover ${featured ? 'border-primary/50' : ''}`}>
      <div className="relative">
        <img 
          src={credit.imageUrl} 
          alt={credit.name} 
          className="w-full h-48 object-cover"
        />
        {featured && (
          <Badge className="absolute top-2 right-2 bg-secondary">
            Featured
          </Badge>
        )}
        <Badge className="absolute bottom-2 left-2 bg-background/90 text-foreground">
          {credit.category}
        </Badge>
      </div>
      <CardContent className="pt-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold truncate">{credit.name}</h3>
          <span className="text-sm font-medium bg-accent rounded-full px-2 py-1">
            {credit.amount} tCO₂e
          </span>
        </div>
        <div className="flex items-center text-muted-foreground text-sm mb-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span>{credit.location}</span>
        </div>
        <div className="flex items-center text-muted-foreground text-sm mb-3">
          <TreePine className="h-4 w-4 mr-1" />
          <span>{credit.method}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-lg font-bold">{formatPrice(credit.price)}</span>
          <span className="text-xs text-muted-foreground">Per Credit</span>
        </div>
      </CardContent>
      <CardFooter className="pt-0 pb-4">
        <Link to={`/credit/${credit.id}`} className="w-full">
          <Button className="w-full">View Details</Button>
        </Link>
      </CardFooter>
    </Card>
  );
};

export default CarbonCreditCard;
