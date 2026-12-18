export const SOCIAL_NETWORKS = ['x', 'instagram', 'youtube', 'tradingview', 'discord'] as const;
export type SocialNetwork = (typeof SOCIAL_NETWORKS)[number];

// A Discord user id is a 17–20 digit snowflake; anything else stored for Discord is a server invite code.
const DISCORD_USER = /^\d{17,20}$/;

/** What each network allows in a handle; the address is always built from the handle, never stored. */
const HANDLES: Record<SocialNetwork, RegExp> = {
  x: /^[A-Za-z0-9_]{1,15}$/,
  instagram: /^[A-Za-z0-9._]{1,30}$/,
  youtube: /^[A-Za-z0-9._-]{3,30}$/,
  tradingview: /^[A-Za-z0-9._-]{1,30}$/,
  discord: /^[A-Za-z0-9-]{2,32}$/,
};

const HOSTS: Record<SocialNetwork, readonly string[]> = {
  x: ['x.com', 'twitter.com'],
  instagram: ['instagram.com'],
  youtube: ['youtube.com'],
  tradingview: ['tradingview.com'],
  discord: ['discord.gg', 'discord.com', 'discordapp.com'],
};

const PROFILE_URL: Record<SocialNetwork, (handle: string) => string> = {
  x: (handle) => `https://x.com/${handle}`,
  instagram: (handle) => `https://www.instagram.com/${handle}/`,
  youtube: (handle) => `https://www.youtube.com/@${handle}`,
  tradingview: (handle) => `https://www.tradingview.com/u/${handle}/`,
  discord: (handle) =>
    DISCORD_USER.test(handle) ? `https://discord.com/users/${handle}` : `https://discord.gg/${handle}`,
};

export const isSocialHandle = (network: SocialNetwork, value: string) => HANDLES[network].test(value);
export const socialUrl = (network: SocialNetwork, handle: string) => PROFILE_URL[network](handle);
/** A Discord handle is either a person's profile or a server's invite. */
export const isDiscordUser = (handle: string) => DISCORD_USER.test(handle);

/** How a saved handle reads back in its field: Discord keeps its short link, since a bare word is refused there. */
export const socialDraft = (network: SocialNetwork, handle: string) =>
  network === 'discord' ? socialUrl(network, handle).replace(/^https:\/\//, '') : handle;

function handleFromPath(network: SocialNetwork, host: string, parts: readonly string[]): string | undefined {
  const [first, second] = parts;
  switch (network) {
    // A YouTube channel is addressed by its @handle; the older /channel/ and /c/ forms are not handles.
    case 'youtube':
      return first?.startsWith('@') ? first.slice(1) : undefined;
    case 'tradingview':
      return first === 'u' ? second : undefined;
    case 'discord':
      if (host === 'discord.gg') return first;
      if (first === 'invite') return second;
      return first === 'users' && second && DISCORD_USER.test(second) ? second : undefined;
    default:
      return first;
  }
}

function handleFromUrl(network: SocialNetwork, text: string): string | undefined {
  const [, host, path = ''] = /^(?:[a-z]+:\/\/)?([^/?#]+)([^?#]*)/i.exec(text) ?? [];
  const lower = host?.toLowerCase().replace(/^(www|m|mobile)\./, '');
  // TradingView serves profiles on country subdomains too, such as uk.tradingview.com.
  const bare = network === 'tradingview' ? lower?.replace(/^[a-z]{2}\./, '') : lower;
  if (!bare || !HOSTS[network].includes(bare)) return undefined;
  return handleFromPath(network, bare, path.split('/').filter(Boolean));
}

/**
 * Reads what someone typed or pasted into a handle: `null` when the field was cleared, `undefined` when it
 * cannot be one. A profile link to the network, `@handle` and the bare handle are all accepted.
 */
export function parseSocialHandle(network: SocialNetwork, input: string): string | null | undefined {
  const text = input.trim();
  if (text === '') return null;
  // A bare Discord username has no page to link to, so Discord takes links only.
  if (network === 'discord' && !text.includes('/')) return undefined;
  const handle = text.includes('/') ? handleFromUrl(network, text) : text.replace(/^@/, '');
  return handle !== undefined && isSocialHandle(network, handle) ? handle : undefined;
}
