import { cn } from '@onlyroi/ui';
import { useFirm, useFirmName } from '../../shared/firm-names';
import { FirmMark } from '../../shell/firm-mark';

interface AllFirmsRowProps {
  firm: string;
  net: string;
  netTone: string;
  roi: string;
  funded: string;
}

const CELL = 'border-t border-line py-2.5';

export function AllFirmsRow({ firm, net, netTone, roi, funded }: AllFirmsRowProps) {
  const status = useFirm(firm);
  const name = useFirmName()(firm);
  return (
    <tr>
      <th scope="row" className={cn(CELL, 'max-w-0 text-left font-normal')}>
        <span className="flex min-w-0 items-center gap-2">
          {status ? <FirmMark firm={status} /> : null}
          <span className="truncate text-ink">{name}</span>
        </span>
      </th>
      <td className={cn(CELL, 'pl-4 text-right font-semibold whitespace-nowrap tabular-nums', netTone)}>{net}</td>
      <td className={cn(CELL, 'pl-4 text-right whitespace-nowrap text-ink-muted tabular-nums')}>{roi}</td>
      <td className={cn(CELL, 'pl-4 text-right whitespace-nowrap text-ink-muted tabular-nums')}>{funded}</td>
    </tr>
  );
}
