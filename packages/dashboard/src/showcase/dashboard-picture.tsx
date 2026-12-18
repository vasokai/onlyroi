import { TooltipProvider } from '@onlyroi/ui';
import { useMemo } from 'react';
import { SourceProvider } from '../data/source-context';
import { ProfileProvider } from '../profile/profile-context';
import { OverviewCard } from '../tabs/overview/overview-card';
import { pictureSource, type PictureAddresses } from './picture-source';
import { SAMPLE_DATASET, SAMPLE_DAY } from './sample-dataset';
import { SAMPLE_PROFILE } from './sample-profile';

interface DashboardPictureProps extends PictureAddresses {
  className?: string;
}

/**
 * The dashboard's own card drawn from a made-up trader's results, to show an account with nothing synced what
 * it will get. It is the real card, so it is sharp at any size; it is a picture, so nothing in it can be used.
 */
export function DashboardPicture({ photoUrl, firmLogoUrl, className }: DashboardPictureProps) {
  const pictured = useMemo(() => pictureSource({ photoUrl, firmLogoUrl }), [photoUrl, firmLogoUrl]);
  return (
    <div inert aria-hidden="true" className={className}>
      <SourceProvider source={pictured}>
        <TooltipProvider>
          <ProfileProvider profile={SAMPLE_PROFILE}>
            <OverviewCard dataset={SAMPLE_DATASET} until={SAMPLE_DAY} today={SAMPLE_DAY} display />
          </ProfileProvider>
        </TooltipProvider>
      </SourceProvider>
    </div>
  );
}
