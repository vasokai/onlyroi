import type { Profile } from '@onlyroi/core';
import type { ReactNode } from 'react';
import { useSource } from '../data/source-context';
import { AvatarFace } from './avatar';
import type { ScoreFinish } from './score/score-tiers';

interface ProfilePictureProps {
  profile: Profile;
  /** The return score's tier, framing the picture; null before there is a score. */
  finish?: ScoreFinish | null;
  /** Sits over the picture's bottom edge. */
  badge?: ReactNode;
}

export function ProfilePicture({ profile, finish = null, badge }: ProfilePictureProps) {
  const source = useSource();
  const face = (
    <AvatarFace
      avatar={profile.avatar}
      src={profile.photo ? source.photoUrl(profile.photo) : null}
      username={profile.username}
      size="card"
    />
  );
  return (
    <div className="relative">
      {finish ? (
        <div className="avatar-frame" data-finish={finish}>
          <span aria-hidden="true" className="avatar-frame-ring" data-ring="outer" />
          <span aria-hidden="true" className="avatar-frame-ring" data-ring="inner" />
          {face}
        </div>
      ) : (
        <>
          <span aria-hidden="true" className="absolute inset-2 rounded-full bg-accent/30 blur-2xl" />
          {face}
        </>
      )}
      {badge ? (
        <div className="absolute -bottom-6 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap">{badge}</div>
      ) : null}
    </div>
  );
}
