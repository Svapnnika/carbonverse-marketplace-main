
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin, Calendar, TreePine, FileText, Shield, Globe, Leaf } from 'lucide-react';
import { CarbonCredit } from '@/types/carbon';
import { formatDate } from '@/lib/utils';
import { ShareButton } from './ShareButton';

interface ProjectDetailsProps {
  credit: CarbonCredit;
}

export const ProjectDetails = ({ credit }: ProjectDetailsProps) => {
  return (
    <div className="space-y-6">
      <div className="relative rounded-lg overflow-hidden mb-6">
        <img 
          src={credit.imageUrl} 
          alt={credit.name} 
          className="w-full h-[300px] md:h-[400px] object-cover"
        />
        <div className="absolute top-4 right-4 flex gap-2">
          <Badge className="bg-primary">
            {credit.category}
          </Badge>
          <ShareButton creditId={credit.id} projectName={credit.name} />
        </div>
      </div>

      <h1 className="text-2xl md:text-3xl font-bold mb-4">{credit.name}</h1>
      
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center">
          <MapPin className="h-5 w-5 mr-2 text-muted-foreground" />
          <span>{credit.location}</span>
        </div>
        <div className="flex items-center">
          <TreePine className="h-5 w-5 mr-2 text-muted-foreground" />
          <span>{credit.method}</span>
        </div>
        <div className="flex items-center">
          <Calendar className="h-5 w-5 mr-2 text-muted-foreground" />
          <span>Issued: {formatDate(credit.issueDate)}</span>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-3">Project Description</h3>
        <p className="text-muted-foreground">{credit.description}</p>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-3">Environmental Impact</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-3 rounded-full mb-3">
                  <TreePine className="h-6 w-6 text-primary" />
                </div>
                <h4 className="font-medium">Conservation</h4>
                <p className="text-sm text-muted-foreground">{credit.conservation}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-3 rounded-full mb-3">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <h4 className="font-medium">CO2 Reduction</h4>
                <p className="text-sm text-muted-foreground">{credit.amount} tCO₂e</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <div className="bg-primary/10 p-3 rounded-full mb-3">
                  <Leaf className="h-6 w-6 text-primary" />
                </div>
                <h4 className="font-medium">Project Type</h4>
                <p className="text-sm text-muted-foreground">{credit.category}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div>
        <h3 className="text-xl font-semibold mb-3">Certification</h3>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="bg-secondary/10 p-3 rounded-full">
                <Shield className="h-6 w-6 text-secondary" />
              </div>
              <div>
                <h4 className="font-medium">{credit.certifier}</h4>
                <p className="text-sm text-muted-foreground mb-2">
                  Verified and certified by {credit.certifier}, ensuring the carbon credits meet high-quality standards.
                </p>
                <div className="flex items-center">
                  <FileText className="h-4 w-4 mr-1 text-secondary" />
                  <a href="#" className="text-sm text-secondary hover:underline">
                    View Certificate
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProjectDetails;
