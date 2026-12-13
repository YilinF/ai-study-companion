import type { NextConfig } from "next";
import { MAX_UPLOAD_MB } from "./src/lib/limits";

const config: NextConfig = {
  experimental: {
    // The default is 1 MB, which a ChatGPT export easily passes. The extra is multipart overhead.
    serverActions: { bodySizeLimit: `${MAX_UPLOAD_MB + 1}mb` },
  },
};

export default config;
