import { cn, SelectMenu } from '@onlyroi/ui';
import { COPY } from '../../copy';
import { CHART_VIEW_ICONS } from './chart-view-icons';
import { CHART_VIEWS, isChartView, type ChartView } from './chart-views';

interface ChartViewMenuProps {
  value: ChartView;
  onChange(view: ChartView): void;
  className?: string;
}

export function ChartViewMenu({ value, onChange, className }: ChartViewMenuProps) {
  const text = COPY.overview.curve;
  return (
    <SelectMenu
      label={text.view}
      value={value}
      options={CHART_VIEWS.map((view) => ({ value: view, label: text.views[view], icon: CHART_VIEW_ICONS[view] }))}
      onChange={(next) => {
        if (isChartView(next)) onChange(next);
      }}
      className={cn('h-8 flex-none px-2.5', className)}
    />
  );
}
