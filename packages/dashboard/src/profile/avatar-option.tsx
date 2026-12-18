import { cn } from '@onlyroi/ui';
import { AvatarFace } from './avatar';

interface AvatarOptionProps {
  name: string;
  avatar: string | null;
  username: string | null;
  selected: boolean;
  onSelect(): void;
}

export function AvatarOption({ name, avatar, username, selected, onSelect }: AvatarOptionProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={name}
      title={name}
      onClick={onSelect}
      className={cn(
        'cursor-pointer rounded-full p-0.5 transition-[box-shadow,opacity] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-hover',
        selected ? 'shadow-[0_0_0_2px_var(--color-accent)]' : 'opacity-70 hover:opacity-100',
      )}
    >
      <AvatarFace avatar={avatar} username={username} size="sm" className="ring-0" />
    </button>
  );
}
