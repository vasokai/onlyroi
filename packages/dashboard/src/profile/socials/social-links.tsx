import { isDiscordUser, SOCIAL_NETWORKS, socialUrl, type SocialNetwork, type Socials } from '@onlyroi/core';
import { cn } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { SocialGlyph } from './social-glyph';

const text = COPY.profile.socials;

// Grey at rest; on hover each takes its brand colour (X's and TradingView's black would vanish here, so white).
const HOVER = {
  x: 'hover:text-white hover:drop-shadow-[0_0_8px_rgb(255_255_255/0.55)]',
  instagram: 'hover:text-[#ff0069] hover:drop-shadow-[0_0_8px_rgb(255_0_105/0.6)]',
  youtube: 'hover:text-[#ff0000] hover:drop-shadow-[0_0_8px_rgb(255_0_0/0.6)]',
  tradingview: 'hover:text-white hover:drop-shadow-[0_0_8px_rgb(255_255_255/0.55)]',
  discord: 'hover:text-[#5865f2] hover:drop-shadow-[0_0_8px_rgb(88_101_242/0.6)]',
} satisfies Record<SocialNetwork, string>;

const labelOf = (network: SocialNetwork, handle: string) => {
  if (network !== 'discord') return text.link(text.names[network], handle);
  return isDiscordUser(handle) ? text.discordProfile : text.discordServer;
};

/** The networks the user has filled in, as bare marks that open their page elsewhere. */
export function SocialLinks({ socials, className }: { socials: Socials; className?: string }) {
  const filled = SOCIAL_NETWORKS.flatMap((network) => {
    const handle = socials[network];
    return handle ? [{ network, handle }] : [];
  });
  if (filled.length === 0) return null;
  return (
    <ul aria-label={text.label} className={cn('flex items-center gap-1', className)}>
      {filled.map(({ network, handle }) => (
        <li key={network}>
          <a
            href={socialUrl(network, handle)}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labelOf(network, handle)}
            title={labelOf(network, handle)}
            className={cn(
              'grid size-7 place-items-center rounded-md text-ink-dim transition-[color,filter] duration-200 focus-visible:outline-2 focus-visible:outline-accent-hover',
              HOVER[network],
            )}
          >
            <SocialGlyph network={network} />
          </a>
        </li>
      ))}
    </ul>
  );
}
