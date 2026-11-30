import type { NextConfig } from "next";

/**
 * Antete de securitate (CSP, pas din recenzia #100). Impuse: doar regulile care nu pot strica paginile (fără
 * încadrare în alte site-uri, fără pluginuri, formulare doar către site, fără schimbarea adresei de bază).
 * În observare (Report-Only): scripturile, stilurile, imaginile și conexiunile, cu sursele folosite azi
 * (hărțile OpenStreetMap / ArcGIS, căutarea de adrese Nominatim). Se impun după ce rapoartele sunt curate.
 */
const MAP_TILES = "https://tile.openstreetmap.org https://server.arcgisonline.com";
const enforced = ["frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"].join("; ");
const reportOnly = [
  "default-src 'self'",
  // Next.js pune scripturi inline (hidratare, tema, JSON-LD): fără nonce, 'unsafe-inline' rămâne necesar.
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${MAP_TILES}`,
  "font-src 'self' data:",
  "connect-src 'self' https://nominatim.openstreetmap.org",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: enforced },
  { key: "Content-Security-Policy-Report-Only", value: reportOnly },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Camera (fotografii) și locația (GPS la mutarea țarcului, livrări) doar pentru site-ul propriu.
  { key: "Permissions-Policy", value: "camera=(self), geolocation=(self), microphone=(), payment=(), usb=()" },
];

const nextConfig: NextConfig = {
  // Documentation Center: Markdown-ul din repo se citește la rulare (MASTER, „Ajutor” pe rol).
  outputFileTracingIncludes: {
    "/master/docs/[[...path]]": ["./docs/documentation-center/**/*.md"],
    "/cont/*/ajutor": ["./docs/documentation-center/**/*.md"],
    "/livrare/ajutor": ["./docs/documentation-center/**/*.md"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  poweredByHeader: false,
  experimental: {
    // Încărcarea la ridicare și confirmarea clientului trimit câte 4 fotografii (comprimate în browser).
    serverActions: { bodySizeLimit: "4mb" },
  },
};

export default nextConfig;
