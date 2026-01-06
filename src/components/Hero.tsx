
import React from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Hero = () => {
  return (
    <div className="relative">
      {/* Background with overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-carbon-dark/80 to-carbon-dark/60 z-0" />
      <div 
        className="relative bg-cover bg-center py-20 md:py-32"
        style={{
          backgroundImage: "url('https://images.unsplash.com/photo-1501854140801-50d01698950b?q=80&w=1920&auto=format&fit=crop')",
          backgroundPosition: "center 40%"
        }}
      >
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl">
            <Badge className="mb-4 animate-pulse-slow">Powered by Solana</Badge>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
              Carbon Credits <br/>for a Sustainable Future
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 max-w-2xl">
              Trade verified carbon credits on our decentralized marketplace. 
              Support climate action projects and offset your carbon footprint with blockchain transparency.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/marketplace">
                <Button size="lg" className="w-full sm:w-auto">
                  Explore Marketplace 
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" size="lg" className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border-white/30">
                  View Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Badge = ({ children, className = '' }) => {
  return (
    <span className={`px-3 py-1 bg-secondary text-white text-sm font-medium rounded-full inline-flex items-center ${className}`}>
      {children}
    </span>
  )
};

export default Hero;
