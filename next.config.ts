import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  allowedDevOrigins: ['192.168.10.168', 'localhost', '127.0.0.1'],
  experimental: {
    agentFeedback: true,
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000'],
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
