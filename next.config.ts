import type { NextConfig } from "next";

// Header keamanan dasar untuk semua halaman
const security = [
  // Browser tidak boleh "menebak" jenis file (mis. file unggahan yang menyamar jadi HTML)
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Situs tidak bisa dibingkai situs lain (mencegah clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/:path*", headers: security },
      // Halaman admin tidak boleh muncul di hasil pencarian
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
};

export default nextConfig;
