
import React, { useState } from 'react';
import { CarbonCredit } from '@/types/carbon';
import { ProjectDetails } from './carbon/ProjectDetails';
import { PurchaseCard } from './carbon/PurchaseCard';
import { TransactionVerification } from './carbon/TransactionVerification';

interface CarbonCreditDetailProps {
  credit: CarbonCredit;
}

const CarbonCreditDetail = ({ credit }: CarbonCreditDetailProps) => {
  const [transactionSignature, setTransactionSignature] = useState<string | null>(null);

  // Function will be passed to PurchaseCard and called after a successful transaction
  const handleTransactionComplete = (signature: string) => {
    setTransactionSignature(signature);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <ProjectDetails credit={credit} />
        {transactionSignature && (
          <div className="mt-8">
            <TransactionVerification transactionSignature={transactionSignature} />
          </div>
        )}
      </div>
      <div className="lg:col-span-1">
        <PurchaseCard 
          credit={credit}
          onTransactionComplete={handleTransactionComplete}
        />
      </div>
    </div>
  );
};

export default CarbonCreditDetail;
