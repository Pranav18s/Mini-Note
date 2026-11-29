/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow the VirtualBox host-only address used to open this dev server.
  // This enables Next.js development assets and the HMR WebSocket on that host.
  allowedDevOrigins: ["192.168.56.1"],

  // Keep API requests same-origin in the browser. Next.js forwards them to Express.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "http://127.0.0.1:5000/api/:path*",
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
