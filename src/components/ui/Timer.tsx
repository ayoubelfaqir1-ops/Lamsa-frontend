import { countdown } from '@/lib/format';
import { useNow } from '@/lib/useNow';

export function Timer({ endsAt }: { endsAt: string }) {
  const now = useNow();
  return <span className="text-clay tabular-nums">{countdown(endsAt, now)}</span>;
}
