import type { NextConfig } from "next";

// GitHub Pages alt adreste yayınlar: NEXT_PUBLIC_BASE_PATH=/depo-adi
const config: NextConfig = {
  output: "export",
  // /basvuru ve /basvuru/ ikisi de açılsın (GitHub Pages sondaki eğik çizgide 404 veriyordu)
  trailingSlash: true,
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
  agentRules: false,
  experimental: { agentUpgrade: false },
  turbopack: { root: __dirname },
};

export default config;
