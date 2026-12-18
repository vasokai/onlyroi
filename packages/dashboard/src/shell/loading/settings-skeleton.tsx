import { Card, CardBody, GlowFrame, Skeleton } from '@onlyroi/ui';

const SECTIONS = ['w-24', 'w-20'] as const;
const CARDS = ['w-56', 'w-64', 'w-44'] as const;

/** Settings before it is known what is connected: the section menu beside a few cards. */
export function SettingsSkeleton() {
  return (
    <div className="@container/page">
      <GlowFrame seamless>
        <div className="px-5 pt-5 max-sm:px-0">
          <Skeleton className="h-5 w-24" />
        </div>
        <CardBody className="grid grid-cols-1 items-start gap-4 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
          <div className="flex gap-2 md:flex-col">
            {SECTIONS.map((width) => (
              <Skeleton key={width} className={`h-9 ${width} md:w-full`} />
            ))}
          </div>
          <div className="flex flex-col gap-3">
            {CARDS.map((width) => (
              <Card key={width} boxed className="flex items-center justify-between gap-6 p-4">
                <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                  <Skeleton className={`h-3.5 max-w-full ${width}`} />
                  <Skeleton className="h-3 w-full max-w-md" />
                </div>
                <Skeleton className="h-8 w-28 flex-none" />
              </Card>
            ))}
          </div>
        </CardBody>
      </GlowFrame>
    </div>
  );
}
