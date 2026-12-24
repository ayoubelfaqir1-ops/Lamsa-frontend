import { useState, type FormEvent } from 'react';
import { ApiError } from '@/api/client';
import type { OrderItem } from '@/api/types';
import { Button } from '@/components/ui/Button';
import { TextArea } from '@/components/ui/Field';
import { StarPicker } from '@/components/ui/Stars';
import { useSendReview } from '@/features/catalog/queries';

export function ReviewForm({ item }: { item: OrderItem }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [missing, setMissing] = useState(false);
  const review = useSendReview();

  if (review.isSuccess) return <p role="status" className="py-2.5">Thank you. Your review is on the piece’s page.</p>;
  if (!open) {
    return (
      <button type="button" className="link-caps min-h-11" aria-label={`Write a review of ${item.product_name}`} onClick={() => setOpen(true)}>
        Write a review
      </button>
    );
  }

  function send(event: FormEvent) {
    event.preventDefault();
    if (rating === 0) setMissing(true);
    else review.mutate({ product: item.product_id, rating, comment: comment.trim() || null });
  }

  return (
    <form onSubmit={send} className="mt-3 grid w-full gap-4 bg-photo p-5">
      <p className="font-semibold">Your review of {item.product_name}</p>
      <StarPicker value={rating} onChange={(value) => { setRating(value); setMissing(false); }} />
      <TextArea label="Tell other buyers about it (optional)" rows={3} maxLength={1000} value={comment} onChange={(event) => setComment(event.target.value)} />
      {missing && <p role="alert" className="text-clay">Choose from one to five stars first.</p>}
      {review.error && <p role="alert" className="text-clay">{review.error instanceof ApiError ? review.error.message : 'We couldn’t send it. Try again.'}</p>}
      <div className="flex flex-wrap gap-3">
        <Button size="sm" type="submit" busy={review.isPending}>Send review</Button>
        <Button size="sm" look="secondary" onClick={() => setOpen(false)}>Not now</Button>
      </div>
    </form>
  );
}
