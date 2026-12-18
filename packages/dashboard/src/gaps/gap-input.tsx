import { GapField } from './gap-field';

interface GapInputProps {
  label: string;
  value: string;
  placeholder: string;
  prefix?: string | null;
  inputMode: 'decimal' | 'text';
  /** Said under the field while what is typed cannot be kept. */
  invalidText: string | null;
  onChange(text: string): void;
}

/** One challenge's value. It only shows what it is given: nothing is kept until the window is saved. */
export function GapInput({ label, value, placeholder, prefix, inputMode, invalidText, onChange }: GapInputProps) {
  return (
    <div className="flex flex-col gap-1">
      <GapField
        label={label}
        value={value}
        placeholder={placeholder}
        prefix={prefix}
        inputMode={inputMode}
        invalid={invalidText !== null}
        onChange={onChange}
        onEnter={() => undefined}
      />
      {invalidText ? <p className="text-right text-[11px] text-warn">{invalidText}</p> : null}
    </div>
  );
}
