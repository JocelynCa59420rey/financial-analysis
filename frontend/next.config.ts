import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

const nextConfig: NextConfig = {
  output: process.env.NEXT_EXPORT ? "export" : undefined,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Headers are not supported in static export, but we keep it for dev mode
  ...(process.env.NEXT_EXPORT
    ? {}
    : {
        headers() {
          // Required by FHEVM
          return Promise.resolve([
            {
              source: "/:path*",
              headers: [
                {
                  key: "Cross-Origin-Opener-Policy",
                  value: "same-origin",
                },
                {
                  key: "Cross-Origin-Embedder-Policy",
                  value: "require-corp",
                },
              ],
            },
            {
              source: "/:path*.wasm",
              headers: [
                { key: "Content-Type", value: "application/wasm" },
                {
                  key: "Cross-Origin-Embedder-Policy",
                  value: "require-corp",
                },
              ],
            },
          ]);
        },
      }),
};

export default nextConfig;

