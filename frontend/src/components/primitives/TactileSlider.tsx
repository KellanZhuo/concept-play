export function TactileSlider({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  description,
  isSweep,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  description?: string;
  isSweep?: boolean;
  onChange: (next: number) => void;
}) {
  const ratio = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;

  return (
    <div data-interactive-zone="true" className="space-y-2 select-none">
      <div className="flex items-center justify-between gap-2 text-sm">
        <label
          htmlFor={id}
          style={{ color: 'var(--ink-primary)' }}
          className="font-medium flex items-center gap-2"
        >
          <span>{label}</span>
          {isSweep && (
            <span
              style={{
                backgroundColor: 'var(--theme-wash)',
                color: 'var(--theme-primary)',
              }}
              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
            >
              扫描横轴
            </span>
          )}
        </label>
        <span
          style={{
            backgroundColor: 'var(--bg-canvas)',
            color: 'var(--theme-primary)',
            boxShadow: 'var(--shadow-sm)',
          }}
          className="rounded-lg px-2.5 py-0.5 text-xs font-mono-code font-medium tabular-nums"
        >
          {value}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>

      {/* Recessed tactile track with GPU-composited scaleX glowing fill */}
      <div className="relative h-7 flex items-center">
        <div
          style={{
            backgroundColor: 'var(--bg-recessed)',
            borderColor: 'var(--border-hairline)',
          }}
          className="relative w-full h-2 rounded-full border overflow-hidden"
        >
          <div
            style={{
              background:
                'linear-gradient(90deg, var(--theme-primary), var(--theme-secondary))',
              transform: `scaleX(${ratio})`,
              transformOrigin: '0% 50%',
            }}
            className="absolute inset-0 rounded-full transition-transform duration-150 ease-out"
          />
        </div>

        {/* Visual tactile thumb */}
        <div
          aria-hidden="true"
          style={{
            left: `calc(${ratio * 100}% - ${ratio * 20}px)`,
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--theme-primary)',
            boxShadow: 'var(--shadow-sm)',
          }}
          className="pointer-events-none absolute top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-transform duration-150 ease-out"
        >
          <span
            style={{ backgroundColor: 'var(--theme-primary)' }}
            className="w-1.5 h-1.5 rounded-full"
          />
        </div>

        {/* Accessible native range input overlay */}
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
      </div>

      <div
        style={{ color: 'var(--ink-subtle)' }}
        className="flex items-center justify-between text-[11px] tabular-nums"
      >
        <span>
          {min}
          {unit ? ` ${unit}` : ''}
        </span>
        {description && (
          <span style={{ color: 'var(--ink-muted)' }} className="truncate px-2">
            {description}
          </span>
        )}
        <span>
          {max}
          {unit ? ` ${unit}` : ''}
        </span>
      </div>
    </div>
  );
}
