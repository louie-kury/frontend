import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'tile.openstreetmap.org' }],
  },
  allowedDevOrigins: ['192.168.10.168', 'localhost', '127.0.0.1'],
  experimental: {
    agentFeedback: true,
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000', '192.168.10.168:3000'],
      bodySizeLimit: '110mb',
    },
    // 로그아웃 뒤에도 로그인 화면이 남는 클라이언트 캐시를 두지 않는다.
    staleTimes: { dynamic: 0 },
  },
  serverExternalPackages: ['@prisma/client', 'prisma', 'mysql2', 'kafkajs', 'mongodb'],
  cacheComponents: true,
  partialPrefetching: true,
};

export default nextConfig;
