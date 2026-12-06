export function SourceAnchorBadge({
  anchorId,
  label,
  onSelect,
}: {
  anchorId: string;
  label?: string;
  onSelect?: (anchorId: string) => void;
}) {
  const display = label || `§${anchorId.replace(/^p/i, '')}`;

  return (
    <button
      type="button"
      data-interactive-zone="true"
      onClick={() => onSelect?.(anchorId)}
      title={`查看原文溯源依据 (${display})`}
      style={{
        backgroundColor: 'var(--bg-recessed)',
        color: 'var(--theme-primary)',
        borderColor: 'var(--border-hairline)',
      }}
      className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-mono-code font-medium tabular-nums cursor-pointer transition-[transform,background-color,border-color] duration-150 ease-out hover:-translate-y-0.5 active:scale-95"
    >
      <span>{display}</span>
    </button>
  );
}
