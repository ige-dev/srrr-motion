import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.SRRR_STATIC_DOCS === "1" && { output: "export" }),
  devIndicators: false,
  poweredByHeader: false,
};

export default config;
