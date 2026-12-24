import { useState, type ReactNode } from 'react';
import { Button } from './Button';

/** A link that asks once before doing something that can't be undone. */
export function Confirm({
  label,
  question,
  yes,
  no = 'Keep it',
  busy,
  onConfirm,
}: {
  label: string;
  question: ReactNode;
  yes: string;
  no?: string;
  busy?: boolean;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className="link-caps min-h-11" onClick={() => setAsking(true)}>
        {label}
      </button>
    );
  }
  return (
    <div className="w-full bg-photo p-5">
      <p className="mb-3.5 font-semibold">{question}</p>
      <div className="flex flex-wrap gap-3">
        <Button size="sm" busy={busy} onClick={onConfirm}>{yes}</Button>
        <Button size="sm" look="secondary" onClick={() => setAsking(false)}>{no}</Button>
      </div>
    </div>
  );
}
