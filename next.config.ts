import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Work, Services and Contact are sections of the home page (anchors), not separate pages.
  // These keep old links working.
  async redirects() {
    return [
      { source: "/work", destination: "/#trabajo", permanent: true },
      { source: "/services", destination: "/#servicios", permanent: true },
      { source: "/contact", destination: "/#contacto", permanent: true },
    ];
  },
};

export default nextConfig;
