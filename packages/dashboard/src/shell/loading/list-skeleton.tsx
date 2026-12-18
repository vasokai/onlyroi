import { CardBody, GlowFrame, Skeleton } from '@onlyroi/ui';

// Uneven on purpose: rows of one length read as a block, not as a list.
const ROW_WIDTHS = ['w-48', 'w-36', 'w-56', 'w-40', 'w-52', 'w-32', 'w-44', 'w-36'] as const;

/** A page that is one framed list: its title, its filter, and rows of a name with a figure at the far end. */
export function ListSkeleton() {
  return (
    <GlowFrame seamless>
      <div className="flex items-center justify-between gap-4 px-5 pt-5 max-sm:px-0">
        <Skeleton className="h-5 w-36" />
        <Skeleton shape="panel" className="h-9 w-56 max-w-[50%]" />
      </div>
      <CardBody className="flex flex-col">
        {ROW_WIDTHS.map((width, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-white/8 py-4 last:border-b-0">
            <Skeleton className="size-8 flex-none" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <Skeleton className={`h-3.5 max-w-full ${width}`} />
              <Skeleton className="h-2.5 w-24" />
            </div>
            <Skeleton className="h-3.5 w-20 flex-none" />
          </div>
        ))}
      </CardBody>
    </GlowFrame>
  );
}
