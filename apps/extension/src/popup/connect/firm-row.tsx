import type { ReactNode } from 'react';
import { Chevron } from '../home/chevron';
import { FirmLogo } from '../home/firm-logo';

interface FirmRowProps {
  slug: string;
  name: string;
  label: string;
  detail?: ReactNode;
  onOpen(): void;
}

export function FirmRow({ slug, name, label, detail, onOpen }: FirmRowProps) {
  return (
    <li>
      <button
        type="button"
        aria-label={label}
        onClick={onOpen}
        className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm transition-colors duration-200 hover:bg-white/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-hover"
      >
        <FirmLogo slug={slug} name={name} />
        <span className="min-w-0 flex-1 truncate text-ink">{name}</span>
        {detail}
        <Chevron className="text-ink-dim" />
      </button>
    </li>
  );
}
