import { siClaude, siCursor } from 'simple-icons';
import { GROK_BOT_PATH, GROK_PATH } from './grok-paths';
import { OPENAI_PATH } from './openai-path';

export const AGENT_IDS = ['claude', 'cursor', 'chatgpt', 'grok', 'grokbot'] as const;
export type AgentId = (typeof AGENT_IDS)[number];

const MARKS: Record<AgentId, { path: string; evenOdd?: boolean }> = {
  claude: siClaude,
  cursor: siCursor,
  chatgpt: { path: OPENAI_PATH, evenOdd: true },
  grok: { path: GROK_PATH, evenOdd: true },
  grokbot: { path: GROK_BOT_PATH, evenOdd: true },
};

/** An AI agent's own mark in the text colour. Decorative: whatever shows it names the agent in words. */
export function AgentMark({ agent, className }: { agent: AgentId; className?: string }) {
  const mark = MARKS[agent];
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d={mark.path} fillRule={mark.evenOdd ? 'evenodd' : undefined} />
    </svg>
  );
}
