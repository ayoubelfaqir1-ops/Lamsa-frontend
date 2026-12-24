const env = import.meta.env;

export const config = {
  apiUrl: env.VITE_API_URL || '/api/v1',
  storageUrl: env.VITE_STORAGE_URL || '/storage',
  googleClientId: env.VITE_GOOGLE_CLIENT_ID || '',
  cardPayments: env.VITE_CARD_PAYMENTS === 'true',
  samplePhotos: env.VITE_SAMPLE_PHOTOS === 'true',
  mockApi: env.VITE_MOCK_API === 'true',
  reverb: {
    key: env.VITE_REVERB_APP_KEY || '',
    host: env.VITE_REVERB_HOST || '',
    port: Number(env.VITE_REVERB_PORT || 443),
    authUrl: env.VITE_REVERB_AUTH_URL || '/broadcasting/auth',
  },
} as const;
