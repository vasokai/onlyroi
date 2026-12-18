/** The finishes a return score earns, lowest first. The names are the product's own. */
export const CERTIFICATE_TIERS = [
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

export type CertificateTier = (typeof CERTIFICATE_TIERS)[number];

/** A colour at a point along a gradient, from 0 to 1. */
export type Stop = readonly [offset: number, colour: string, opacity?: number];

/** How much frame a tier wears: a light from above, a full frame, a double one, a glowing one, a marked one. */
export type FrameLevel = 0 | 1 | 2 | 3 | 4;

export interface TierLook {
  /** The metal on the big numbers, top to bottom. */
  face: readonly Stop[];
  /** A sheen laid across the metal, left to right, where the finish has one. */
  sheen?: readonly Stop[];
  /** A fine sparkle over the metal. */
  glitter?: boolean;
  light: string;
  main: string;
  deep: string;
  /** How strongly the top of the card is lit. */
  haze: number;
  frame: FrameLevel;
  /** The colours a full frame runs through, corner to corner. */
  ring?: readonly string[];
}

const even = (colours: readonly string[]): Stop[] =>
  colours.map((colour, index) => [colours.length === 1 ? 0 : index / (colours.length - 1), colour]);

const GOLD: Stop[] = [
  [0, '#fff8d6'],
  [0.36, '#ffd86a'],
  [0.5, '#e0a325'],
  [0.57, '#8a5608'],
  [0.82, '#f6c453'],
  [1, '#fff0b8'],
];

/** Each tier's look. The metals are the ones the score is lettered in, so a certificate matches its score. */
export const TIER_LOOKS: Record<CertificateTier, TierLook> = {
  // Unranked still has the card's light: a quiet silver, so it reads as a certificate and not as a blank.
  plain: {
    face: even(['#c9c9d1', '#8a8a93', '#5c5c66', '#a2a2ab']),
    light: '#e2e2e8',
    main: '#a2a2ab',
    deep: '#5c5c66',
    haze: 0.34,
    frame: 0,
  },
  bronze: {
    face: [
      [0, '#ffe2c2'],
      [0.36, '#e0a26a'],
      [0.5, '#a8612a'],
      [0.57, '#5a2f0d'],
      [0.84, '#cf8a4e'],
      [1, '#ffd9b0'],
    ],
    light: '#ffe2c2',
    main: '#e0a26a',
    deep: '#a8612a',
    haze: 0.42,
    frame: 0,
  },
  frost: {
    face: [
      [0, '#ffffff'],
      [0.45, '#dcf0ff'],
      [0.6, '#8fb6cf'],
      [1, '#dcf0ff'],
    ],
    light: '#ffffff',
    main: '#dcf0ff',
    deep: '#8fb6cf',
    haze: 0.42,
    frame: 0,
  },
  platinum: {
    face: [
      [0, '#ffffff'],
      [0.35, '#d9dde6'],
      [0.5, '#8d94a3'],
      [0.56, '#5b6170'],
      [0.85, '#c4c9d4'],
      [1, '#f4f6fa'],
    ],
    light: '#ffffff',
    main: '#d9dde6',
    deep: '#5b6170',
    haze: 0.42,
    frame: 1,
  },
  'molten-gold': {
    face: [
      [0, '#fff6c8'],
      [0.15, '#ffd24a'],
      [0.3, '#b97a0c'],
      [0.45, '#ffe48a'],
      [0.6, '#a86a06'],
      [0.75, '#ffd24a'],
      [0.9, '#fff6c8'],
      [1, '#ffd24a'],
    ],
    light: '#fff6c8',
    main: '#ffd24a',
    deep: '#a86a06',
    haze: 0.42,
    frame: 1,
  },
  'gold-glitter': {
    face: GOLD,
    glitter: true,
    light: '#fff8d6',
    main: '#ffd86a',
    deep: '#8a5608',
    haze: 0.42,
    frame: 1,
  },
  holo: {
    face: [
      [0, '#f2fff8'],
      [0.4, '#b8f0d3'],
      [0.5, '#2fbf7c'],
      [0.56, '#0f6b44'],
      [1, '#7fe0b0'],
    ],
    sheen: [
      [0.28, '#ff78dc', 0],
      [0.44, '#ff78dc', 0.6],
      [0.56, '#78c8ff', 0.6],
      [0.72, '#78c8ff', 0],
    ],
    light: '#f2fff8',
    main: '#7fe0b0',
    deep: '#0f6b44',
    haze: 0.42,
    frame: 2,
    ring: ['#7df9ff', '#b388ff', '#ff8fd8', '#ffe98a', '#7fe0b0', '#7df9ff'],
  },
  emerald: {
    face: [
      [0, '#c8ffe4'],
      [0.35, '#2ee89a'],
      [0.52, '#058a52'],
      [0.6, '#01401f'],
      [0.88, '#19c07a'],
      [1, '#a8ffd6'],
    ],
    light: '#c8ffe4',
    main: '#07e88a',
    deep: '#058a52',
    haze: 0.42,
    frame: 2,
    ring: ['#c8ffe4', '#07e88a', '#01401f', '#19c07a', '#c8ffe4', '#07e88a', '#01401f', '#c8ffe4'],
  },
  champion: {
    face: GOLD,
    sheen: [
      [0, '#ff4f8b', 0.35],
      [0.33, '#fff35c', 0.2],
      [0.66, '#3dff8f', 0.3],
      [1, '#2fd2ff', 0.35],
    ],
    light: '#fff8d6',
    main: '#ffd86a',
    deep: '#8a5608',
    haze: 0.42,
    frame: 2,
    ring: ['#fff8d6', '#ffd86a', '#8a5608', '#ffb347', '#fff8d6', '#ffd86a', '#8a5608', '#fff8d6'],
  },
  diamond: {
    face: [
      [0, '#ffffff'],
      [0.38, '#dff1ff'],
      [0.5, '#8ec2f0'],
      [0.57, '#3d6ea8'],
      [0.82, '#c8e6ff'],
      [1, '#ffffff'],
    ],
    light: '#ffffff',
    main: '#8ec2f0',
    deep: '#3d6ea8',
    haze: 0.42,
    frame: 3,
    ring: ['#ffffff', '#8ec2f0', '#3d6ea8', '#c8e6ff', '#ffffff', '#8ec2f0', '#3d6ea8', '#ffffff'],
  },
  plasma: {
    face: [
      [0, '#ffffff'],
      [0.4, '#b8f6ff'],
      [0.6, '#2ce0ff'],
      [1, '#0a8fff'],
    ],
    light: '#ffffff',
    main: '#2ce0ff',
    deep: '#0a8fff',
    haze: 0.42,
    frame: 3,
    ring: ['#ffffff', '#2ce0ff', '#0a8fff', '#8a5bff', '#2ce0ff', '#ffffff', '#0a8fff', '#ffffff'],
  },
  prism: {
    face: [
      [0, '#ffffff'],
      [0.38, '#f1ecff'],
      [0.5, '#b9a7e8'],
      [0.57, '#6f5fb0'],
      [0.84, '#e4dcff'],
      [1, '#ffffff'],
    ],
    light: '#ffffff',
    main: '#c8b6ff',
    deep: '#6f5fb0',
    haze: 0.42,
    frame: 4,
    ring: ['#ffffff', '#c8b6ff', '#6f5fb0', '#e4dcff', '#ffffff', '#c8b6ff', '#6f5fb0', '#ffffff'],
  },
  crystal: {
    face: [
      [0, '#ffffff'],
      [0.36, '#e6f7ff'],
      [0.5, '#8fd3f5'],
      [0.57, '#2f7fb3'],
      [0.84, '#bfeaff'],
      [1, '#ffffff'],
    ],
    sheen: [
      [0, '#ff4f8b', 0.45],
      [0.25, '#fff35c', 0.35],
      [0.5, '#3dff8f', 0.4],
      [0.75, '#2fd2ff', 0.45],
      [1, '#8a5bff', 0.45],
    ],
    light: '#ffffff',
    main: '#8fd3f5',
    deep: '#2f7fb3',
    haze: 0.42,
    frame: 4,
    ring: ['#ffffff', '#ff8fd8', '#ffffff', '#9be7ff', '#ffffff', '#ffe9a8', '#ffffff', '#b388ff', '#ffffff'],
  },
};
