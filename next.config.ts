import type { NextConfig } from "next";

const isStaticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  // S3 can only serve static files. Keep the normal server build as the
  // default, and enable a full export only for `npm run build:s3`.
  output: isStaticExport ? "export" : undefined,
  trailingSlash: isStaticExport,
};

export default nextConfig;
