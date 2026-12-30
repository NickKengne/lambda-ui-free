/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    // 14,000 icons behind one entry point: load only the ones that are used
    optimizePackageImports: ["@hugeicons/core-free-icons"],
  },
  images: { unoptimized: true },
  poweredByHeader: false,
  async headers() {
    // Registry files are for the shadcn CLI and for agents, not for search results
    return [{ source: "/r/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex" }] }];
  },
  async redirects() {
    return [{ source: "/", destination: "/components", permanent: false }];
  },
};

export default nextConfig;
