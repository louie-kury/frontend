import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'tile.openstreetmap.org' }],
  },
  allowedDevOrigins: ['192.168.10.168', 'localhost', '127.0.0.1'],
  experimental: {
    agentFeedback: true,
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000'],
      bodySizeLimit: '110mb',
    },
  },
  serverExternalPackages: ['@prisma/client', 'prisma', 'mysql2', 'kafkajs', 'mongodb'],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
