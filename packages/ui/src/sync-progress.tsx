interface SyncProgressProps {
  label: string;
  /** 0 to 100, or `null` while the amount of work is not known yet. */
  percent: number | null;
}

export function SyncProgress({ label, percent }: SyncProgressProps) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent ?? undefined}
      className="h-2 overflow-hidden rounded-full bg-white/8"
    >
      {percent === null ? (
        <div className="h-full w-full shimmer-track" />
      ) : (
        <div
          className="h-full shimmer-fill rounded-full transition-[width] duration-300"
          style={{ width: `${percent}%` }}
        />
      )}
    </div>
  );
}
