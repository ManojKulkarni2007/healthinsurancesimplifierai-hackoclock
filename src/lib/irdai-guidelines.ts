export interface Guideline {
  id: string;
  title: string;
  citation: string;
  description: string;
  relevance: string;
}

export const IRDAI_GUIDELINES: Guideline[] = [
  {
    id: 'tech-rejection',
    title: 'No Rejection on Technical Grounds',
    citation: 'IRDAI/HLT/REG/CIR/193/07/2020',
    description: 'Claims cannot be rejected on technical grounds if the treatment is medically necessary and the procedure was followed.',
    relevance: 'Use this when a claim is rejected for "minor documentation delays" or "missing minor details".'
  },
  {
    id: 'waiting-period-std',
    title: 'Standardization of Waiting Periods',
    citation: 'IRDAI/HLT/REG/CIR/07/2020',
    description: 'Initial waiting period for illnesses cannot exceed 30 days. Specific illness waiting periods are capped.',
    relevance: 'Use this if the insurer applies a longer waiting period than what is standard or mentioned in your policy.'
  },
  {
    id: 'portability-rights',
    title: 'Right to Portability',
    citation: 'IRDAI Protection of Policyholders\' Interests Regulations 2017',
    description: 'Waiting period credits must be transferred when you switch insurers.',
    relevance: 'Use this if a new insurer denies a claim based on "Pre-existing Disease" even though you ported your policy.'
  },
  {
    id: 'claim-settlement-timeline',
    title: 'Claim Settlement Timeline',
    citation: 'IRDAI (Protection of Policyholders’ Interests) Regulations, 2017',
    description: 'Insurers must settle or reject a claim within 30 days of receiving all necessary documents.',
    relevance: 'Use this if the insurer is delaying your claim without a valid reason for more than a month.'
  }
];
