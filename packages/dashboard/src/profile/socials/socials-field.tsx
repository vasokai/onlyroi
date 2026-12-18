import { parseSocialHandle, SOCIAL_NETWORKS, socialDraft, type SocialNetwork, type Socials } from '@onlyroi/core';
import { cn, FIELD_CLASS } from '@onlyroi/ui';
import { useId } from 'react';
import { COPY } from '../../copy';
import { SocialGlyph } from './social-glyph';

const text = COPY.profile.socials;

export type SocialDrafts = Record<SocialNetwork, string>;

export const draftsOf = (socials: Socials): SocialDrafts =>
  Object.fromEntries(
    SOCIAL_NETWORKS.map((network) => {
      const handle = socials[network];
      return [network, handle ? socialDraft(network, handle) : ''];
    }),
  ) as SocialDrafts;

/** The handles to save, or null while any field holds something that cannot be one. */
export function socialsFrom(drafts: SocialDrafts): Socials | null {
  const parsed = SOCIAL_NETWORKS.map((network) => [network, parseSocialHandle(network, drafts[network])] as const);
  if (parsed.some(([, handle]) => handle === undefined)) return null;
  return Object.fromEntries(parsed) as Socials;
}

interface SocialsFieldProps {
  value: SocialDrafts;
  onChange(value: SocialDrafts): void;
}

/** One line per network; a pasted profile link is turned into its handle when the field is left. */
export function SocialsField({ value, onChange }: SocialsFieldProps) {
  const id = useId();
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-xs text-ink-muted">{text.label}</legend>
      {SOCIAL_NETWORKS.map((network) => {
        const handle = parseSocialHandle(network, value[network]);
        const invalid = handle === undefined;
        const field = `${id}${network}`;
        return (
          <div key={network} className="flex flex-col gap-1">
            <label
              htmlFor={field}
              className={cn(
                FIELD_CLASS,
                'flex items-center gap-2.5 focus-within:bg-white/10 focus-within:outline-2 focus-within:outline-accent-hover',
                invalid && 'outline-2 outline-warn/60',
              )}
            >
              <SocialGlyph network={network} className="text-ink-muted" />
              <span className="sr-only">{text.names[network]}</span>
              <input
                id={field}
                value={value[network]}
                placeholder={text.placeholders[network]}
                autoComplete="off"
                spellCheck={false}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${field}-problem` : undefined}
                onChange={(event) => onChange({ ...value, [network]: event.target.value })}
                onBlur={() => {
                  if (typeof handle === 'string') onChange({ ...value, [network]: socialDraft(network, handle) });
                }}
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-dim"
              />
            </label>
            {invalid ? (
              <p id={`${field}-problem`} role="alert" className="text-xs text-warn">
                {text.invalid[network]}
              </p>
            ) : null}
          </div>
        );
      })}
    </fieldset>
  );
}
