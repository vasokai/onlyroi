import { FIRM_LOGOS, SHOWCASE_TRADER_URL } from '@onlyroi/assets';
import { DashboardPicture } from '@onlyroi/dashboard';
import { FirmTable } from '@onlyroi/ui';
import type { ReactNode } from 'react';
import { POPUP_COPY } from '../copy';

interface ShowcaseProps {
  /** What to do next, said under the headline. */
  body: string;
  /** The way to a first sync, when this view can offer one. */
  action?: ReactNode;
}

/** What an account with nothing synced sees: the dashboard it will get, fading into the way to it. */
export function Showcase({ body, action }: ShowcaseProps) {
  return (
    <section aria-labelledby="showcase-title" className="flex flex-col items-center">
      {/* Cut off where the card would run on, and dimmed from the top down so it reads as a preview, not as data. */}
      <DashboardPicture
        photoUrl={SHOWCASE_TRADER_URL}
        firmLogoUrl={(firm) => FIRM_LOGOS[firm]}
        className="max-h-[34rem] w-full overflow-hidden [mask-image:linear-gradient(#000_18%,transparent_88%)] opacity-60 saturate-[0.7] lg:max-h-[38rem]"
      />
      <div className="relative -mt-28 flex flex-col items-center gap-3 px-4 pb-6 text-center lg:-mt-36">
        <h2 id="showcase-title" className="text-xl font-semibold tracking-[-0.01em] text-ink sm:text-2xl">
          {POPUP_COPY.home.showcase.title}
        </h2>
        <p className="max-w-md text-sm text-ink-muted sm:text-[15px]">{body}</p>
        {action ? <div className="mt-2 flex flex-wrap justify-center gap-2">{action}</div> : null}
      </div>
      <FirmTable logos={FIRM_LOGOS} />
    </section>
  );
}
