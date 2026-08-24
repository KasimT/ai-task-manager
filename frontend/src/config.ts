// config.ts — Central configuration for frontend

const envUrl = import.meta.env.VITE_API_URL;

export const API_BASE_URL: string = (() => {
  // If explicitly set to an external production URL (e.g. https://api.yourdomain.com), use it
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl;
  }
  // When accessed via browser (local, mobile, or tunnel), use current origin so Vite proxies /tasks to the backend
  if (typeof window !== "undefined" && window.location.origin) {
    return window.location.origin;
  }
  return envUrl || "http://localhost:8000";
})();


