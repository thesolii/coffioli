/** @type {import('next').NextConfig} */
const nextConfig = {
  // OpenNext expects production output in .next; isolate dev previews on Windows.
  distDir: process.env.NODE_ENV === "development" ? ".next-dev" : ".next",
};

export default nextConfig;
