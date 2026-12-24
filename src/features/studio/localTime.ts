const pad = (part: number) => String(part).padStart(2, '0');

/** ISO time from the API → the value of a datetime-local field, in the maker's own time zone. */
export function toLocalInput(iso: string) {
  const date = new Date(iso);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export const fromLocalInput = (value: string) => new Date(value).toISOString();
