const rawUrl =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  'https://pczzufpowcwatxbffxpg.supabase.co';
const rawKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
  'sb_publishable_HHI0hVR2wiMX8OP45MGF0A_v6oNdWEc';

function normalizeProjectUrl(value: string): string {
  return value.replace(/\/+$/, '').replace(/\/rest\/v1$/i, '');
}

export const CLOUD_URL = normalizeProjectUrl(rawUrl);
export const CLOUD_ANON_KEY = rawKey;

/**
 * Publishable/anon-ключ Supabase — публичный client key, он защищён RLS.
 * В Vitest облако выключено, чтобы unit-тесты не ходили в сеть; интеграция
 * проверяется отдельным браузерным сценарием на реальном проекте.
 */
export const CLOUD_ENABLED =
  import.meta.env.MODE !== 'test' &&
  import.meta.env.VITE_DISABLE_CLOUD !== '1' &&
  Boolean(CLOUD_URL && CLOUD_ANON_KEY);
