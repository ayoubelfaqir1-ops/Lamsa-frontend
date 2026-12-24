import type Echo from 'laravel-echo';
import { config } from './config';
import { session } from './session';

let connection: Promise<Echo<'reverb'>> | undefined;
let connectedWith: string | null = null;

/** Opens one Reverb connection, only when someone is signed in and a key is set. */
export function connectEcho() {
  if (!config.reverb.key || !session.get()) return null;
  if (connection && connectedWith === session.get()) return connection;
  connection?.then((echo) => echo.disconnect());
  connectedWith = session.get();
  connection = Promise.all([import('laravel-echo'), import('pusher-js')]).then(
    ([{ default: LaravelEcho }, { default: Pusher }]) =>
      new LaravelEcho({
        broadcaster: 'reverb',
        Pusher,
        key: config.reverb.key,
        wsHost: config.reverb.host || window.location.hostname,
        wsPort: config.reverb.port,
        wssPort: config.reverb.port,
        forceTLS: window.location.protocol === 'https:' || config.reverb.port === 443,
        enabledTransports: ['ws', 'wss'],
        authEndpoint: config.reverb.authUrl,
        auth: { headers: { Authorization: `Bearer ${connectedWith}`, Accept: 'application/json' } },
      }),
  );
  return connection;
}
