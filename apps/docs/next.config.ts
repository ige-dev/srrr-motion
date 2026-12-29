import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.SRRR_STATIC_DOCS === "1"
    ? { output: "export" as const }
    : {
        // Static hosting handles the same published links in vercel.json.
        async redirects() {
          return ["", "/ko"].map((prefix) => ({
            source: prefix + "/feedback-provider",
            destination: prefix + "/srrr-motion-provider",
            permanent: true,
          }));
        },
      }),
  devIndicators: false,
  poweredByHeader: false,
};

export default config;
