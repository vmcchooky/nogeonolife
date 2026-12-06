import type { NextConfig } from "next";

/* Security headers cho mọi route (báo cáo rà soát bảo mật 06/12):
   - CSP ở mức an toàn cho app hiện tại: chặn nhúng iframe (frame-ancestors),
     khóa base-uri/form-action/object, chỉ cho ảnh từ chính site + quorix.io.vn
     (logo/avatar hotlink) + avatar Google; script/style vẫn cần 'unsafe-inline'
     vì Next tự chèn script/style nội tuyến — siết bằng nonce là việc đợt sau.
   - HSTS, nosniff, referrer và permissions policy theo chuẩn thông dụng. */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://quorix.io.vn https://*.googleusercontent.com",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self' https://*.supabase.co",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  cacheComponents: true,
  partialPrefetching: true,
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
};

export default nextConfig;
