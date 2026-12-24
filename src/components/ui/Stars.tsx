import { Icon } from './Icon';

export function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5`} className="inline-flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Icon key={star} name="star" size={18} filled={star <= Math.round(rating)} />
      ))}
    </span>
  );
}

export function StarPicker({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return (
    <fieldset className="flex">
      <legend className="sr-only">Your rating</legend>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          aria-pressed={value === star}
          aria-label={star === 1 ? '1 star' : `${star} stars`}
          className="flex size-11 items-center justify-center"
          onClick={() => onChange(star)}
        >
          <Icon name="star" size={28} filled={star <= value} />
        </button>
      ))}
    </fieldset>
  );
}
