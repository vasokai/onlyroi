import { Card, GlowFrame, Skeleton } from '@onlyroi/ui';

const FIGURE_WIDTHS = ['w-32', 'w-24', 'w-20'] as const;
const METRIC_WIDTHS = ['w-32', 'w-20', 'w-10', 'w-28', 'w-36'] as const;
const PASS_RATES = [0, 1, 2] as const;
const MONTHS = Array.from({ length: 12 }, (_, month) => month);

/** The overview before its figures are known. The grid is the profile card's own, so nothing moves when they land. */
export function OverviewSkeleton() {
  return (
    <div className="flex flex-col gap-4">
      <GlowFrame
        seamless
        frameClassName="@container/card"
        className="flex flex-col @card-lg/card:grid @card-lg/card:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]"
      >
        <div className="grid content-start p-5 @max-card-sm/card:justify-items-center @max-card-sm/card:px-0 @card-sm/card:grid-cols-[9rem_minmax(0,1fr)] @card-sm/card:gap-x-6">
          <Skeleton shape="round" className="aspect-square w-28 @card-sm/card:w-full" />
          <div className="flex w-full flex-col gap-2.5 self-center @max-card-sm/card:mt-8 @max-card-sm/card:items-center">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <div className="flex w-full flex-wrap gap-x-10 gap-y-4 pt-9 @max-card-sm/card:pt-6 @card-sm/card:col-span-2">
            {FIGURE_WIDTHS.map((width, index) => (
              <div key={width} className="flex flex-col gap-3">
                <Skeleton className="h-2.5 w-16" />
                <Skeleton className={`${index === 0 ? 'h-8' : 'h-6'} ${width}`} />
              </div>
            ))}
          </div>
          <Skeleton shape="panel" className="mt-8 h-56 w-full opacity-60 @card-sm/card:col-span-2" />
        </div>
        <div className="flex flex-col gap-7 border-line p-5 @max-card-lg/card:border-t @max-card-lg/card:px-0 @card-lg/card:border-l">
          <Skeleton shape="panel" className="h-9 w-72 max-w-full" />
          <div className="flex flex-col">
            {METRIC_WIDTHS.map((width) => (
              <div key={width} className="flex items-center justify-between border-b border-white/8 py-3">
                <Skeleton className={`h-3.5 ${width}`} />
                <Skeleton className="h-3.5 w-20" />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4">
            <Skeleton className="h-3.5 w-20" />
            <div className="grid grid-cols-3 gap-5">
              {PASS_RATES.map((rate) => (
                <div key={rate} className="flex flex-col gap-2.5">
                  <Skeleton className="h-2.5 w-14" />
                  <Skeleton className="h-5 w-12" />
                  <Skeleton shape="round" className="h-2 w-full" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlowFrame>
      <Card className="flex flex-col gap-5 p-5">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-5 w-40" />
          <Skeleton shape="panel" className="h-9 w-36" />
        </div>
        <div className="grid grid-cols-6 gap-2 @card-sm/card:grid-cols-12">
          {MONTHS.map((month) => (
            <Skeleton key={month} shape="panel" className="h-20" />
          ))}
        </div>
      </Card>
    </div>
  );
}
