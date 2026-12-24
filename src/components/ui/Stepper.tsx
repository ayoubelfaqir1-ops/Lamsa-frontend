export function Stepper({
  value,
  min = 1,
  max = 100,
  label,
  onChange,
  disabled,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  onChange: (value: number) => void;
  disabled?: boolean;
}) {
  const button = 'h-full w-11 text-xl disabled:text-field';
  return (
    <div role="group" aria-label={label} className="inline-flex h-[50px] items-center border border-field">
      <button type="button" className={button} aria-label="One fewer" disabled={disabled || value <= min} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-semibold tabular-nums">
        {value}
      </span>
      <button type="button" className={button} aria-label="One more" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
