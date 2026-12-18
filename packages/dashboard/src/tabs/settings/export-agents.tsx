import { AgentMark, cn, RIM_LIGHT, type AgentId } from '@onlyroi/ui';

const AGENTS: readonly AgentId[] = ['claude', 'cursor', 'chatgpt', 'grok'];
// One tilt per tile, fanning out from the middle the way the site's agent tiles do.
const TILTS = ['-rotate-9', '-rotate-3', 'rotate-3', 'rotate-9'] as const;

/** The AI marks from the site, overlapped. Decoration only: the text beside it says what the file is for. */
export function ExportAgents() {
  return (
    <div aria-hidden="true" className="relative flex flex-none items-center px-1">
      <div className="absolute inset-x-2 top-1/2 h-6 -translate-y-1/2 rounded-full bg-accent/20 blur-xl" />
      {AGENTS.map((agent, index) => (
        <span
          key={agent}
          data-agent={agent}
          className={cn(
            RIM_LIGHT,
            TILTS[index],
            'relative size-10 rounded-md p-px shadow-[0_10px_18px_rgb(0_0_0/0.7)]',
            index > 0 && '-ml-3',
          )}
        >
          {/* 5px = the rim's 6px corner less its 1px width, so the two curves stay parallel. */}
          <span className="grid size-full place-items-center rounded-[5px] bg-panel text-ink">
            <AgentMark agent={agent} className="size-[46%]" />
          </span>
        </span>
      ))}
    </div>
  );
}
