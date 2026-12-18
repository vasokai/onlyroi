import type { SocialNetwork } from '@onlyroi/core';
import { siDiscord, siInstagram, siTradingview, siX, siYoutube } from 'simple-icons';
import { cn } from '@onlyroi/ui';

const PATHS: Record<SocialNetwork, string> = {
  x: siX.path,
  instagram: siInstagram.path,
  youtube: siYoutube.path,
  tradingview: siTradingview.path,
  discord: siDiscord.path,
};

export function SocialGlyph({ network, className }: { network: SocialNetwork; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={cn('size-4 flex-none', className)} fill="currentColor">
      <path d={PATHS[network]} />
    </svg>
  );
}
