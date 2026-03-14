/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  distDir: 'dist', // Cambia 'public' por 'dist' (o cualquier otro nombre)
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;