
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const apiBaseUrl =
  process.env.NODE_ENV === "development"
    ? "http://127.0.0.1:5000"
    : process.env.API_INTERNAL_URL || "http://api:5000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",

  outputFileTracingRoot: path.join(__dirname, "../../"),

  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiBaseUrl}/api/:path*`,
      },
    ];
  },

  experimental: {
    agentFeedback: true,
  },

  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,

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
