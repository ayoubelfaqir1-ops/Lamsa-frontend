import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { config } from '@/lib/config';
import { session } from '@/lib/session';
import { server } from '@/test/server';
import { api, ApiError } from './client';

const url = `${config.apiUrl}/thing`;

describe('api', () => {
  it('sends the token and leaves empty filters out of the address', async () => {
    session.set('abc');
    server.use(http.get(url, ({ request }) => HttpResponse.json({ auth: request.headers.get('Authorization'), search: new URL(request.url).search })));
    expect(await api('/thing', { query: { q: 'vase', sort: undefined, page: 2, store: '' } })).toEqual({ auth: 'Bearer abc', search: '?q=vase&page=2' });
  });

  it('sends a form with a file as POST, with the real method inside', async () => {
    server.use(http.post(url, async ({ request }) => HttpResponse.json({ method: (await request.formData()).get('_method') })));
    expect(await api('/thing', { method: 'PUT', body: new FormData() })).toEqual({ method: 'PUT' });
  });

  it('gives the first message of each wrong field', async () => {
    server.use(http.post(url, () => HttpResponse.json({ message: 'Invalid', errors: { email: ['Already used.', 'Other'] } }, { status: 422 })));
    await expect(api('/thing', { method: 'POST' })).rejects.toMatchObject({ status: 422, fields: { email: 'Already used.' } });
  });

  it('hides server details and explains a lost connection', async () => {
    server.use(http.get(url, () => HttpResponse.json({ message: 'SQLSTATE[42P01]' }, { status: 500 })));
    await expect(api('/thing')).rejects.toThrow('Something went wrong on our side');
    server.use(http.get(url, () => HttpResponse.error()));
    await expect(api('/thing')).rejects.toEqual(expect.any(ApiError));
  });

  it('logs out when the token is refused', async () => {
    session.set('old');
    server.use(http.get(url, () => HttpResponse.json({ message: 'Unauthenticated.' }, { status: 401 })));
    await expect(api('/thing')).rejects.toMatchObject({ status: 401 });
    expect(session.get()).toBeNull();
  });
});
