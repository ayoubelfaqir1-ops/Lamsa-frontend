import { setupServer } from 'msw/node';
import { handlers } from '@/mocks/handlers';

/** The practice API, so tests and `npm run dev:mock` share the same answers. */
export const server = setupServer(...handlers);
