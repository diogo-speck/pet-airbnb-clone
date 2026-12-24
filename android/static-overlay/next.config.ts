import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Space estático: exportação completa, dados no navegador.
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
