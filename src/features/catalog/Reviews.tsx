import { Button } from '@/components/ui/Button';
import { Stars } from '@/components/ui/Stars';
import { formatDay } from '@/lib/format';
import { useReviews } from './queries';

export function Reviews({ slug }: { slug: string }) {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useReviews(slug);
  const reviews = data?.pages.flatMap((page) => page.data) ?? [];
  if (reviews.length === 0) return <p className="text-center text-mute">No reviews yet.</p>;
  return (
    <div className="mx-auto max-w-3xl">
      <ul className="border-b border-line">
        {reviews.map((review) => (
          <li key={review.id} className="border-t border-line py-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold">{review.user.name ?? 'Buyer'}</span>
              <span className="text-[0.9375rem] text-mute">{formatDay(review.created_at)}</span>
            </div>
            <div className="mt-1.5"><Stars rating={review.rating} /></div>
            {review.comment && <p className="mt-2 leading-relaxed">{review.comment}</p>}
          </li>
        ))}
      </ul>
      {hasNextPage && (
        <div className="mt-7 text-center">
          <Button look="secondary" busy={isFetchingNextPage} onClick={() => fetchNextPage()}>Show more reviews</Button>
        </div>
      )}
    </div>
  );
}
