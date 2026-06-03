import type { NextConfig } from "next";

/**
 * Origin of the ChurchSync backend API (the Supabase-backed service).
 * Defaults to the backend's local dev port (`next dev -p 8080`).
 */
const BACKEND_API_URL =
  process.env.BACKEND_API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  /**
   * Proxy every `/api/*` request to the backend.
   *
   * Why a proxy instead of calling the backend directly:
   *  - The backend is a headless API on a different origin and sends NO CORS
   *    headers, so a browser `fetch` to it cross-origin would be blocked.
   *  - Routing through the frontend's own origin makes every request
   *    same-origin, so the backend's httpOnly Supabase (`sb-*`) session
   *    cookies are set/sent transparently — no CORS, no cookie juggling.
   *
   * The browser only ever talks to this Next app; this app forwards to the
   * backend server-to-server.
   */
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${BACKEND_API_URL}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
