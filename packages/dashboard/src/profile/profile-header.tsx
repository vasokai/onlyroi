import { Button, cn, PencilIcon } from '@onlyroi/ui';
import { lazy, Suspense, useState, type ReactNode } from 'react';
import { COPY } from '../copy';
import { useProfile } from './profile-context';
import { MethodMarks } from './methods/method-marks';
import { SocialLinks } from './socials/social-links';

// Fetched when the pencil is first pressed: the form and its checks are no part of showing a profile.
const ProfileDialog = lazy(() => import('./profile-dialog').then((module) => ({ default: module.ProfileDialog })));

const text = COPY.profile;

/** Who this dashboard belongs to and how they trade, over the figures that are their result. */
interface ProfileHeaderProps {
  className?: string;
  /** Leaves out the way to edit, where the profile shown is not the user's to change. */
  readOnly?: boolean;
  /** What else can be done from the card, beside the way to edit. */
  actions?: ReactNode;
}

export function ProfileHeader({ className, readOnly = false, actions }: ProfileHeaderProps) {
  const profile = useProfile();
  const [editing, setEditing] = useState(false);
  const named = profile.username !== null;
  return (
    <header
      className={cn(
        'flex items-start gap-2 @max-card-sm/card:flex-col @max-card-sm/card:items-center @max-card-sm/card:text-center @card-sm/card:gap-4',
        className,
      )}
    >
      {/* Wide, the name keeps clear of the buttons pinned beside it; narrow, they sit under it. */}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col gap-1 @max-card-sm/card:w-full @max-card-sm/card:items-center',
          named && (actions ? '@card-sm/card:pr-40' : '@card-sm/card:pr-20'),
        )}
      >
        <p className={cn('max-w-full text-xl leading-7 font-semibold tracking-[-.02em] text-ink', named && 'truncate')}>
          {profile.username ?? text.setUp.title}
        </p>
        {named ? (
          <>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 @max-card-sm/card:justify-center">
              {profile.style ? (
                <p className="text-[15px] font-medium text-ink-medium">{text.style.names[profile.style]}</p>
              ) : null}
              <SocialLinks socials={profile.socials} className="-ml-1.5" />
            </div>
            <MethodMarks methods={profile.methods} className="mt-1 @max-card-sm/card:justify-center" />
          </>
        ) : (
          <p className="text-xs text-ink-muted">{text.setUp.lead}</p>
        )}
      </div>
      {readOnly ? null : named ? (
        // Wide: pinned to the card's corner, which the card marks as the positioned box. Narrow: one row of equals.
        <div className="flex items-center gap-2 @max-card-sm/card:mt-2 @max-card-sm/card:grid @max-card-sm/card:w-full @max-card-sm/card:auto-cols-fr @max-card-sm/card:grid-flow-col @card-sm/card:absolute @card-sm/card:top-5 @card-sm/card:right-5">
          {actions}
          <Button size="sm" variant="secondary" aria-label={text.edit} onClick={() => setEditing(true)}>
            <PencilIcon />
            {text.editShort}
          </Button>
        </div>
      ) : (
        <div className="flex flex-none items-center gap-2">
          {actions}
          <Button size="sm" onClick={() => setEditing(true)}>
            {text.setUp.action}
          </Button>
        </div>
      )}
      {editing ? (
        <Suspense fallback={null}>
          <ProfileDialog profile={profile} onClose={() => setEditing(false)} />
        </Suspense>
      ) : null}
    </header>
  );
}
