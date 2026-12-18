/** How far a sample challenge got. */
export type SampleOutcome = 'funded' | 'lost-phase-2' | 'lost-phase-1' | 'running';

interface SamplePlan {
  firm: string;
  program: string;
  size: number;
  fee: number;
}

const TRADEIFY: SamplePlan = { firm: 'tradeify', program: 'Two Step 50K', size: 50_000, fee: 89 };
const FUNDEDNEXT: SamplePlan = { firm: 'fundednext', program: 'Stellar 2-Step 15K', size: 15_000, fee: 59 };
const ALPHA: SamplePlan = { firm: 'alpha-capital', program: 'Alpha Pro 50K', size: 50_000, fee: 119 };
const FTMO: SamplePlan = { firm: 'ftmo', program: '2-Step 25K', size: 25_000, fee: 149 };

/** Every challenge the sample trader bought, oldest first: one about every two weeks for a year. */
export const SAMPLE_PURCHASES: readonly (readonly [plan: SamplePlan, outcome: SampleOutcome])[] = [
  [FUNDEDNEXT, 'lost-phase-1'],
  [TRADEIFY, 'funded'],
  [TRADEIFY, 'lost-phase-2'],
  [FUNDEDNEXT, 'lost-phase-1'],
  [ALPHA, 'funded'],
  [TRADEIFY, 'lost-phase-2'],
  [TRADEIFY, 'funded'],
  [FTMO, 'lost-phase-1'],
  [FUNDEDNEXT, 'lost-phase-2'],
  [FUNDEDNEXT, 'funded'],
  [TRADEIFY, 'lost-phase-1'],
  [TRADEIFY, 'funded'],
  [ALPHA, 'lost-phase-2'],
  [FUNDEDNEXT, 'lost-phase-1'],
  [FTMO, 'funded'],
  [TRADEIFY, 'lost-phase-2'],
  [TRADEIFY, 'lost-phase-1'],
  [FUNDEDNEXT, 'funded'],
  [TRADEIFY, 'lost-phase-2'],
  [ALPHA, 'lost-phase-1'],
  [TRADEIFY, 'funded'],
  [FUNDEDNEXT, 'lost-phase-2'],
  [TRADEIFY, 'lost-phase-1'],
  [TRADEIFY, 'running'],
];

/** What the funded accounts paid, in the order it was asked for: each account in turn, every four weeks. */
export const SAMPLE_PAID: readonly number[] = [
  420, 640, 515.5, 780, 935, 610, 1150, 480, 725, 890, 1040, 560, 835, 690, 760, 450,
];
