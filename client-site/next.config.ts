import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@live-mcq/shared-types'],
};

export default nextConfig;
