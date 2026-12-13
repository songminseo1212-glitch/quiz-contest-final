// 2026-12-11 19:47 KST
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 작업 12 허점 시험 단계 0에서 찾음(tests/evidence/20261213-1518-attacks-stage0.md): 다른 사이트의 틀 안에 넣기를 막고, 프레임워크 이름을 알리지 않는다.
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "X-Content-Type-Options", value: "nosniff" },
        ],
      },
    ];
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
