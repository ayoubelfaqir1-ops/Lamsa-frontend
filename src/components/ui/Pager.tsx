import type { Meta } from '@/api/types';
import { Button } from './Button';

export function Pager({ meta, onChange }: { meta: Meta; onChange: (page: number) => void }) {
  if (meta.last_page <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-5">
      <Button size="sm" look="secondary" disabled={meta.current_page <= 1} onClick={() => onChange(meta.current_page - 1)}>
        Previous
      </Button>
      <span className="tabular-nums">
        {meta.current_page} of {meta.last_page}
      </span>
      <Button size="sm" look="secondary" disabled={meta.current_page >= meta.last_page} onClick={() => onChange(meta.current_page + 1)}>
        Next
      </Button>
    </nav>
  );
}
