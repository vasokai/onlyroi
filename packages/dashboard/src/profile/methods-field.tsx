import { MAX_METHODS, TRADING_METHODS, type TradingMethod } from '@onlyroi/core';
import { Chip } from '@onlyroi/ui';
import { COPY } from '../copy';

interface MethodsFieldProps {
  value: readonly TradingMethod[];
  onChange(value: TradingMethod[]): void;
}

/** The methods the trader names as their own: any of the list, up to a few. */
export function MethodsField({ value, onChange }: MethodsFieldProps) {
  const text = COPY.profile.methods;
  const full = value.length >= MAX_METHODS;
  const toggle = (method: TradingMethod) =>
    onChange(value.includes(method) ? value.filter((chosen) => chosen !== method) : [...value, method]);
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 text-xs text-ink-muted">
        {text.label} <span className="text-ink-dim">{text.hint(MAX_METHODS)}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {TRADING_METHODS.map((method) => {
          const chosen = value.includes(method);
          return (
            <Chip
              key={method}
              pressed={chosen}
              // Once the few are chosen the rest wait until one is given up.
              disabled={full && !chosen}
              onClick={() => toggle(method)}
            >
              {text.names[method]}
            </Chip>
          );
        })}
      </div>
    </fieldset>
  );
}
