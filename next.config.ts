import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // As instruções do repo são escritas à mão: o next dev não acrescenta as dele.
  agentRules: false,
  experimental: { agentUpgrade: false },
  images: {
    unoptimized: true,
  },
  poweredByHeader: false,
};

export default nextConfig;
