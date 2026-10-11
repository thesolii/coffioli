/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep the production build separate from a running dev preview on Windows.
  distDir: process.env.NODE_ENV === "production" ? ".next-build" : ".next",
};

export default nextConfig;
