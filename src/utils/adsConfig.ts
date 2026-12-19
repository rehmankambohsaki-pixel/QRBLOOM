/**
 * Single environment-driven flag for Google AdSense display containers.
 * Set VITE_ADS_ENABLED=true in Vercel / environment settings only after
 * AdSense account approval to render ad containers. Defaults to false.
 */
export const ADS_ENABLED: boolean =
  import.meta.env.VITE_ADS_ENABLED === 'true';
