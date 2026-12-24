import { useEffect, useRef, useState } from 'react';
import { config } from '@/lib/config';

interface GoogleIdentity {
  accounts: {
    id: {
      initialize(options: { client_id: string; callback: (answer: { credential: string }) => void }): void;
      renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
    };
  };
}
declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

const SCRIPT = 'https://accounts.google.com/gsi/client';
let loading: Promise<void> | undefined;

function loadGoogle() {
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = undefined;
      reject(new Error('Google sign-in did not load'));
    };
    document.head.append(script);
  });
  return loading;
}

/** Google's own button, as their rules ask. Shows nothing until a client ID is set. */
export function GoogleButton({ onToken }: { onToken: (idToken: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const callback = useRef(onToken);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    callback.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!config.googleClientId) return;
    let active = true;
    loadGoogle()
      .then(() => {
        if (!active || !box.current || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: config.googleClientId,
          callback: ({ credential }) => callback.current(credential),
        });
        window.google.accounts.id.renderButton(box.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: Math.min(400, box.current.offsetWidth),
        });
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, []);

  if (!config.googleClientId) return null;
  return (
    <div className="mb-6">
      <div ref={box} className="flex min-h-11 justify-center" />
      {failed && <p className="text-center text-[0.9375rem] text-mute">Google sign-in didn’t load. Use your email below.</p>}
      <div className="mt-6 flex items-center gap-4 text-[0.9375rem] text-mute before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">
        or with your email
      </div>
    </div>
  );
}
