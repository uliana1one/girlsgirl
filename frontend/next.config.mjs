/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['geist'],
  typescript: {
    ignoreBuildErrors: true,
  },
  allowedDevOrigins: ["127.0.0.1", "localhost"],
  async redirects() {
    return [
      { source: "/auth/sign-up", destination: "/#waitlist", permanent: false },
    ]
  },
}

export default nextConfig
