import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Space/demo build: a fully static export. The demo data lives in the
  // browser (localStorage), so no server, database or login is required.
  output: "export",
  trailingSlash: true,
  images: {
    // The static export has no image-optimization server.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "lh3.googleusercontent.com" },
      { protocol: "https", hostname: "res.cloudinary.com" },
      { protocol: "https", hostname: "a0.muscache.com" },
    ],
  },
};

export default nextConfig;
