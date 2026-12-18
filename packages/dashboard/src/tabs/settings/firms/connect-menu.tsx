import { SelectMenu, type SelectOption } from '@onlyroi/ui';
import { useMemo } from 'react';
import { COPY } from '../../../copy';
import { useSource } from '../../../data/source-context';
import { FIRM_CATEGORIES, type FirmStatus } from '../../../data/types';
import { FirmMark } from '../../../shell/firm-mark';

// A firm in two markets is listed under both, and each entry of the list needs a value of its own.
const SEPARATOR = '/';

/** The firms not yet connected, in one menu divided by market. Choosing one reads it straight away, from its own dashboard. */
export function ConnectMenu({ firms }: { firms: readonly FirmStatus[] }) {
  const text = COPY.settings.firms;
  const source = useSource();
  const options = useMemo<SelectOption[]>(
    () =>
      FIRM_CATEGORIES.flatMap((category) =>
        firms
          .filter((firm) => firm.categories.includes(category))
          .map((firm) => ({
            value: `${category}${SEPARATOR}${firm.slug}`,
            label: firm.name,
            group: COPY.settings.categories[category],
            icon: <FirmMark firm={firm} />,
          })),
      ),
    [firms],
  );
  return (
    <SelectMenu
      label={text.connectLabel}
      placeholder={text.connectPlaceholder}
      value=""
      options={options}
      onChange={(value) => void source.syncFirm(value.slice(value.indexOf(SEPARATOR) + 1))}
      className="w-full sm:w-64"
    />
  );
}
