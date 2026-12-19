export function FilterPills({
  label,
  options,
  value,
  onChange,
  disabled = false,
}: {
  disabled?: boolean;
  label: string;
  options: Record<string, string>;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {Object.entries(options).map(([id, text]) => (
        <button
          key={id}
          type="button"
          disabled={disabled}
          aria-pressed={id === value}
          onClick={() => onChange(id)}
          className="rounded-full bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-200 aria-pressed:bg-pop-selected aria-pressed:text-white"
        >
          {text}
        </button>
      ))}
    </div>
  );
}
