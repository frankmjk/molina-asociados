import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: {
    // Importa solo los iconos usados de lucide-react
    optimizePackageImports: ["lucide-react"],
  },
};

export default nextConfig;
