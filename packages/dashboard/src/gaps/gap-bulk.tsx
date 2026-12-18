import { Button } from '@onlyroi/ui';
import { useState } from 'react';
import { COPY } from '../copy';
import { GapField } from './gap-field';

interface GapBulkProps {
  label: string;
  placeholder: string;
  prefix?: string | null;
  inputMode: 'decimal' | 'text';
  /** How many challenges the value would go to. */
  count: number;
  /** Returns whether the value was accepted. */
  onApply(text: string): boolean;
}

/** One value for every challenge of a product. It goes to their fields; saving is a step of its own. */
export function GapBulk({ label, placeholder, prefix, inputMode, count, onApply }: GapBulkProps) {
  const [text, setText] = useState('');
  const [invalid, setInvalid] = useState(false);
  const apply = () => {
    if (text.trim() === '') return;
    const accepted = onApply(text);
    setInvalid(!accepted);
    if (accepted) setText('');
  };
  return (
    <div className="flex items-center gap-2">
      <GapField
        label={label}
        value={text}
        placeholder={placeholder}
        prefix={prefix}
        inputMode={inputMode}
        invalid={invalid}
        className="w-28"
        onChange={(value) => {
          setText(value);
          setInvalid(false);
        }}
        onEnter={apply}
      />
      <Button size="sm" variant="secondary" onClick={apply}>
        {COPY.gaps.applyToAll(count)}
      </Button>
    </div>
  );
}
