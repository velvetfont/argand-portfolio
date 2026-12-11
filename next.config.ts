import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Work and Services are sections of the home page (anchors), not separate pages.
  // These keep old links working.
  async redirects() {
    return [
      { source: "/work", destination: "/#trabajo", permanent: true },
      { source: "/services", destination: "/#servicios", permanent: true },
    ];
  },
};

export default nextConfig;
