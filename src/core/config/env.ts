export const ENV = {
  API_URL: (import.meta.env.VITE_API_URL as string | undefined) || 'http://localhost:8097/api',
  DEMO_MODE: (import.meta.env.VITE_DEMO_MODE as string | undefined) !== 'false',
  DEFAULT_TENANT_SLUG: (import.meta.env.VITE_TENANT_SLUG as string | undefined) || 'semob',
};
