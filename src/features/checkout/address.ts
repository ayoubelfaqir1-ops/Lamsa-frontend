export interface DeliveryAddress {
  name: string;
  phone: string;
  street: string;
  city: string;
  postcode: string;
}

/** The API stores the delivery address as one line of text, 500 characters at most. */
export function joinAddress({ name, phone, street, city, postcode }: DeliveryAddress) {
  const town = [city, postcode].map((part) => part.trim()).filter(Boolean).join(' ');
  return [name, street, town, phone].map((part) => part.trim()).filter(Boolean).join(', ');
}
