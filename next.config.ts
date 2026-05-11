import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  /*
   * If a lockfile exists above this app (e.g. ~/package-lock.json), Next may pick the wrong
   * workspace root and produce broken / inconsistent .next chunks (Cannot find module './NNNN.js').
   */
  outputFileTracingRoot: path.join(__dirname),

  /** Keep Stripe as a Node-native CJS module — bundling it can break its factory (`originalFactory.call`). */
  serverExternalPackages: ["stripe"]
};

export default nextConfig;
