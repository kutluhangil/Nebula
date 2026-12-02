import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Self-contained server bundle for the macmini-server container (deploy/Dockerfile).
  output: "standalone",
  images: {
    // Only the hosts this app actually reads. The imgur and wikimedia entries
    // were left over from the retired r-spacex feed, and would have quietly
    // become live permissions the moment an <Image> dropped `unoptimized`.
    remotePatterns: [
      { protocol: "https", hostname: "apod.nasa.gov" },
      { protocol: "https", hostname: "**.nasa.gov" },
      { protocol: "https", hostname: "mars.nasa.gov" },
      { protocol: "https", hostname: "sdo.gsfc.nasa.gov" },
    ],
  },
};

export default nextConfig;
