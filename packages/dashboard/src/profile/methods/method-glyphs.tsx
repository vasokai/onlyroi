import type { TradingMethod } from '@onlyroi/core';
import type { ReactNode } from 'react';
import { ICT_CUPS } from './ict-cups';
import { SMC_SQUARES } from './smc-squares';
import { SquareCells } from './square-cells';

// `data-draw` strokes trace themselves in; `data-fade` fills and guide lines fade in after them.
const draw = { 'data-draw': '', pathLength: 1 } as const;
const fade = { 'data-fade': '' } as const;
const solid = { fill: 'currentColor', stroke: 'none' } as const;

/** Each method drawn on a 24-unit box, from the diagram its traders know it by. */
export const METHOD_GLYPHS: Record<TradingMethod, ReactNode> = {
  ict: (
    <>
      <circle {...draw} cx={12} cy={12} r={11.4} strokeWidth={1.2} />
      <path
        {...fade}
        {...solid}
        fillRule="evenodd"
        transform="translate(12 12) scale(.82) translate(-12 -12)"
        d={ICT_CUPS}
      />
    </>
  ),
  smc: <SquareCells rows={SMC_SQUARES} />,
  'supply-demand': (
    <>
      <rect {...fade} {...solid} x={5} y={2} width={17} height={5} opacity={0.3} />
      <rect {...fade} {...solid} x={10} y={17} width={12} height={5} opacity={0.3} />
      <path {...draw} d="M2 13 8 4l6 15 7-10" />
    </>
  ),
  'price-action': (
    <>
      <path {...draw} d="M6.5 6v12M16 2v20" />
      <rect {...fade} {...solid} x={4} y={9} width={5} height={6} opacity={0.5} />
      <rect {...fade} {...solid} x={13} y={4} width={6} height={15} />
    </>
  ),
  'order-flow': (
    <g {...fade} {...solid}>
      <rect x={1} y={2} width={2.5} height={19} />
      <g opacity={0.45}>
        <rect x={9} y={2} width={3} height={2.5} />
        <rect x={14} y={2} width={4} height={2.5} />
        <rect x={7} y={6.5} width={5} height={2.5} />
        <rect x={14} y={6.5} width={6} height={2.5} />
        <rect x={8} y={15.5} width={4} height={2.5} />
        <rect x={14} y={15.5} width={7} height={2.5} />
        <rect x={9} y={20} width={3} height={2.5} />
        <rect x={14} y={20} width={3} height={2.5} />
      </g>
      <rect x={5.5} y={11} width={6.5} height={2.5} />
      <rect x={14} y={11} width={8} height={2.5} />
    </g>
  ),
  'malaysian-snr': (
    <>
      <path {...fade} d="M2 12h20" strokeDasharray="2 2" opacity={0.5} />
      <path {...draw} d="M2 19l5-7 5 7M12 5l5 7 5-7" />
    </>
  ),
  wyckoff: (
    <>
      <path {...fade} d="M2 8h20M2 16h20" strokeDasharray="2 2" opacity={0.5} />
      <path {...draw} d="M2 2l3 17 3-11 4 8 2-5 3 10 5-19" />
    </>
  ),
  'elliott-wave': <path {...draw} d="M2 22l3-7 2 3 4-11 2 4 3-9 2 7 1.5-3 2.5 8" />,
  automated: (
    <>
      <rect {...draw} x={4} y={6} width={16} height={14} rx={2} />
      <path {...draw} d="M12 2v4M9 11v2M15 11v2M9 16h6" />
    </>
  ),
  indicators: (
    <>
      <path {...fade} d="M2 4h20M2 20h20" opacity={0.35} />
      <path {...draw} d="M2 10c3-5 6-5 8 0s5 5 8 0l3-3" />
    </>
  ),
  news: <path {...fade} {...solid} d="M13 2 5 13h6l-1 9 8-11h-6z" />,
};
