export type LoanSource = 'DU' | 'Imported';
export type LoanStatus = 'Ready for Pricing' | 'Missing Data' | 'Ineligible';
export type ServicingType = 'Retained' | 'Released';

export interface Loan {
  id: string;
  sellerLoanId: string;
  source: LoanSource;
  caseFileId: string | null;
  productName: string;
  servicing: ServicingType;
  basePrice: number | null;
  srp: number | null;
  llpas: number | null;
  allInPrice: number | null;
  upb: number;
  lastUpdated: Date;
  status: LoanStatus;
}

export interface PipelineSummary {
  totalLoans: number;
  totalUpb: number;
  readyForPricing: number;
  readyForPricingUpb: number;
  missingData: number;
  missingDataUpb: number;
  ineligible: number;
}

export interface LoanSourceStat {
  label: string;
  count: number;
  upb: number;
  percentage: number;
  color: string;
}
