/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['geist'],
  typescript: {
    ignoreBuildErrors: true,
  },
  allowedDevOrigins: ["127.0.0.1", "localhost"],
}

export default nextConfig
