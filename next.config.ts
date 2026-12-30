import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        pathname: '/u/**',
      },
      {
        protocol: 'https',
        hostname: 'gitlab.com',
        pathname: '/uploads/-/system/user/avatar/**/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/a/**',
      },
    ],
  },
  async redirects() {
    // The onboarding screen was removed; old links go to the dashboard.
    return [{ source: "/get-started", destination: "/dashboard", permanent: false }];
  },
  output: "standalone"
};

export default nextConfig;