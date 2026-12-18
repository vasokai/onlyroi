export const SCORE_FINISHES = [
  'plain',
  'bronze',
  'frost',
  'platinum',
  'molten-gold',
  'gold-glitter',
  'holo',
  'emerald',
  'champion',
  'diamond',
  'plasma',
  'prism',
  'crystal',
] as const;

export type ScoreFinish = (typeof SCORE_FINISHES)[number];

export interface ScoreTier {
  finish: ScoreFinish;
  /** The lowest score in tenths that reaches it: 25 is 2.5x. */
  from: number;
}

export const SCORE_TIERS: readonly ScoreTier[] = [
  { finish: 'plain', from: 0 },
  { finish: 'bronze', from: 10 },
  { finish: 'frost', from: 20 },
  { finish: 'platinum', from: 25 },
  { finish: 'molten-gold', from: 30 },
  { finish: 'gold-glitter', from: 35 },
  { finish: 'holo', from: 40 },
  { finish: 'emerald', from: 45 },
  { finish: 'champion', from: 50 },
  { finish: 'diamond', from: 55 },
  { finish: 'plasma', from: 60 },
  { finish: 'prism', from: 100 },
  { finish: 'crystal', from: 200 },
];
