import { cn, GlowFrame } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { useProfile } from './profile-context';
import { ProfileHeader } from './profile-header';
import { ProfilePicture } from './profile-picture';
import type { ScoreFinish } from './score/score-tiers';

interface ProfileCardProps {
  /** The return score's tier, or null before there is a score. */
  finish: ScoreFinish | null;
  /** The return score, worn on the picture's edge. */
  score?: ReactNode;
  /** The headline figures, under the name. */
  figures?: ReactNode;
  /** The curve, across the whole card under the picture. */
  chart?: ReactNode;
  /** The figures that sum the trader up: beside the profile when wide, under it otherwise. */
  summary: ReactNode;
  /** Shown as a picture of a dashboard, not as the user's own: always framed, with nothing to edit. */
  display?: boolean;
  /** What else can be done from the card, beside the way to edit the profile. */
  actions?: ReactNode;
}

export function ProfileCard({ finish, score, figures, chart, summary, display = false, actions }: ProfileCardProps) {
  const profile = useProfile();
  return (
    <GlowFrame
      seamless={!display}
      frameClassName="@container/card"
      className="flex flex-col @card-lg/card:grid @card-lg/card:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
    >
      <div
        className={cn(
          // Narrow, the picture stands in the middle with the name under it; wider, the two sit side by side.
          'relative grid content-start p-5 @max-card-sm/card:justify-items-center @card-sm/card:grid-cols-[9rem_minmax(0,1fr)] @card-sm/card:gap-x-6',
          // Without its frame the card sits flush with the page; framed, it keeps its padding.
          !display && '@max-card-sm/card:px-0',
        )}
      >
        <aside className="self-start @max-card-sm/card:w-28">
          <ProfilePicture profile={profile} finish={finish} badge={score} />
        </aside>
        {/* 2rem clears the score, which hangs below the picture's edge. */}
        <ProfileHeader
          className="self-center @max-card-sm/card:mt-8 @max-card-sm/card:w-full"
          readOnly={display}
          actions={actions}
        />
        {figures ? <div className="w-full pt-9 @max-card-sm/card:pt-6 @card-sm/card:col-span-2">{figures}</div> : null}
        {chart ? <div className="w-full pt-5 @card-sm/card:col-span-2">{chart}</div> : null}
      </div>
      <div className="border-line @max-card-lg/card:border-t @card-lg/card:border-l">{summary}</div>
    </GlowFrame>
  );
}
