import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cx } from '@/lib/cx';

const box = 'w-full border bg-white px-3.5 text-base text-ink';
const edge = (error?: string) => (error ? 'border-clay' : 'border-field');

interface Shared {
  label: string;
  hint?: ReactNode;
  error?: string;
}

function Wrap({ id, label, hint, error, children }: Shared & { id: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 block font-semibold">
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={`${id}-note`} className="mt-2 text-[0.9375rem] text-mute">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-note`} className="mt-2 text-[0.9375rem] text-clay">
          {error}
        </p>
      )}
    </div>
  );
}

const described = (id: string, { hint, error }: Shared) => ({
  'aria-invalid': error ? true : undefined,
  'aria-describedby': hint || error ? `${id}-note` : undefined,
});

export function Field({ label, hint, error, ...input }: Shared & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <input id={id} {...described(id, { label, hint, error })} {...input} className={cx(box, 'h-[50px]', edge(error))} />
    </Wrap>
  );
}

export function TextArea({ label, hint, error, ...input }: Shared & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <textarea id={id} rows={5} {...described(id, { label, hint, error })} {...input} className={cx(box, 'block py-3', edge(error))} />
    </Wrap>
  );
}

export function Select({ label, hint, error, children, ...input }: Shared & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Wrap id={id} label={label} hint={hint} error={error}>
      <select id={id} {...described(id, { label, hint, error })} {...input} className={cx(box, 'h-[50px]', edge(error))}>
        {children}
      </select>
    </Wrap>
  );
}

export function Checkbox({ label, count, ...input }: { label: ReactNode; count?: number } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cx('flex min-h-11 items-center gap-3', input.disabled ? 'text-field' : 'cursor-pointer')}>
      <input type="checkbox" {...input} className="size-5 shrink-0 accent-ink" />
      <span className="flex-1">{label}</span>
      {count !== undefined && <span className="text-[0.9375rem] text-mute">{count}</span>}
    </label>
  );
}
