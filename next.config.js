/** @type {import('next').NextConfig} */
const nextConfig = {
  // Modo standalone: gera bundle mínimo para rodar em container Docker
  output: 'standalone',
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3001', 'localhost:3000', 'localhost'],
    },
  },
};

export default nextConfig;
