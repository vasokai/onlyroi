import { cn } from './cn';
import { RIM_LIGHT } from './glow-frame';

// Each lane's seconds per loop, and how far it starts along: unequal, so the tiles never line up into columns.
const LANES = [
  { seconds: 64, shift: '0%' },
  { seconds: 82, shift: '-9%' },
  { seconds: 70, shift: '-4%' },
] as const;
// Five copies, moved by a fifth: the lane loops unseen, and four copies still cover the widest panel.
const COPIES = [0, 1, 2, 3, 4];

interface FirmTableProps {
  /** Each firm's logo address, by its slug. */
  logos: Readonly<Record<string, string>>;
}

/** The firms that can be synced, as tiles leaning back on a table, each lane sliding past the next. */
export function FirmTable({ logos }: FirmTableProps) {
  const entries = Object.entries(logos);
  const lanes = LANES.map((lane, row) => ({
    ...lane,
    logos: entries.filter((_logo, index) => index % LANES.length === row),
  }));
  return (
    <div
      aria-hidden="true"
      className="relative h-52 w-full overflow-hidden [mask-image:linear-gradient(transparent,#000_22%,#000_55%,transparent),linear-gradient(90deg,transparent,#000_18%,#000_82%,transparent)] [mask-composite:intersect] [perspective:1100px] sm:h-64"
    >
      <div data-glow className="absolute top-1/2 left-1/2 h-24 w-2/3 -translate-x-1/2 bg-accent/20 blur-[60px]" />
      <div className="absolute top-6 left-1/2 flex origin-top [transform:translateX(-50%)_rotateX(36deg)_rotateZ(-4deg)] flex-col gap-4">
        {lanes.map((lane, index) => (
          <div key={lane.seconds} style={{ marginLeft: lane.shift }}>
            <div
              className="flex w-max firm-drift"
              style={{ animationDuration: `${lane.seconds}s`, animationDirection: index % 2 ? 'reverse' : 'normal' }}
            >
              {COPIES.flatMap((copy) =>
                lane.logos.map(([slug, url]) => (
                  <span
                    key={`${copy}${slug}`}
                    className={cn(
                      RIM_LIGHT,
                      'mr-4 size-16 flex-none rounded-md p-px shadow-[0_18px_28px_rgb(0_0_0/0.75)] sm:size-[4.5rem]',
                    )}
                  >
                    {/* 5px = the rim's 6px corner less its 1px width, so the two curves stay parallel. */}
                    <span className="grid size-full place-items-center rounded-[5px] bg-panel">
                      <img
                        src={url}
                        alt=""
                        width={44}
                        height={44}
                        // Dozens of them, all decoration: they wait for what the page needs to be drawn.
                        fetchPriority="low"
                        decoding="async"
                        className="size-10 rounded-md sm:size-11"
                      />
                    </span>
                  </span>
                )),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
