export interface PolicyData {
  insurer: string;
  planName: string;
  sumInsured: number;
  exclusions: string[];
  waitingPeriods: { [key: string]: string };
  cashless: boolean;
  networkHospitals: string[];
  rawText?: string;
}

export const COMMON_PROCEDURES = [
  { id: 'cataract', name: 'Cataract Surgery', typicalCost: 45000 },
  { id: 'knee', name: 'Knee Replacement', typicalCost: 250000 },
  { id: 'appendectomy', name: 'Appendectomy', typicalCost: 60000 },
  { id: 'kidney_stones', name: 'Kidney Stone Removal', typicalCost: 75000 },
  { id: 'angioplasty', name: 'Angioplasty', typicalCost: 180000 },
  { id: 'dialysis', name: 'Dialysis', typicalCost: 5000 },
  { id: 'hernia', name: 'Hernia Repair', typicalCost: 55000 },
  { id: 'hysterectomy', name: 'Hysterectomy', typicalCost: 90000 },
  { id: 'chemotherapy', name: 'Chemotherapy', typicalCost: 40000 },
  { id: 'gallbladder', name: 'Gallbladder Removal', typicalCost: 65000 },
];
