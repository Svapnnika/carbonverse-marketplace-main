
import React from 'react';
import { 
  Card, CardContent, CardHeader, CardTitle 
} from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { formatPrice } from '@/lib/utils';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FiltersProps {
  filters: {
    priceRange: [number, number]; // Explicitly define as tuple type
    categories: string[];
    sort: string;
  };
  availableCategories: { id: string; label: string }[];
  onChange: (name: string, value: any) => void;
  onReset: () => void;
}

const MarketplaceFilters = ({ 
  filters, 
  availableCategories, 
  onChange, 
  onReset 
}: FiltersProps) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>Filters</CardTitle>
          <Button variant="ghost" size="sm" onClick={onReset}>
            Reset
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="text-sm font-medium mb-3">Sort By</h3>
          <Select 
            value={filters.sort} 
            onValueChange={(value) => onChange('sort', value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select sort option" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="price_asc">Price: Low to High</SelectItem>
              <SelectItem value="price_desc">Price: High to Low</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="oldest">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <h3 className="text-sm font-medium mb-3">Price Range</h3>
          <div className="space-y-3">
            <Slider
              defaultValue={[filters.priceRange[0], filters.priceRange[1]]}
              max={100}
              step={1}
              onValueChange={(value) => onChange('priceRange', value as [number, number])}
            />
            <div className="flex items-center justify-between">
              <span className="text-sm">{formatPrice(filters.priceRange[0])}</span>
              <span className="text-sm">{formatPrice(filters.priceRange[1])}</span>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-medium mb-3">Categories</h3>
          <div className="space-y-2">
            {availableCategories.map((category) => (
              <div key={category.id} className="flex items-center space-x-2">
                <Checkbox 
                  id={category.id} 
                  checked={filters.categories.includes(category.id)}
                  onCheckedChange={(checked) => {
                    if (checked) {
                      onChange('categories', [...filters.categories, category.id]);
                    } else {
                      onChange('categories', filters.categories.filter(c => c !== category.id));
                    }
                  }}
                />
                <Label htmlFor={category.id}>{category.label}</Label>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MarketplaceFilters;
