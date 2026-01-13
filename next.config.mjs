/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,
  trailingSlash: true,
  reactStrictMode: false,
  output: 'export',
  images: {
    unoptimized: true
  },
  eslint: {
    // 빌드 시 ESLint 에러 무시
    ignoreDuringBuilds: true
  },
  typescript: {
    // 빌드 시 TypeScript 에러 무시
    ignoreBuildErrors: true
  },
  // 에러 페이지 prerendering 비활성화
  generateBuildId: async () => {
    return 'build-' + Date.now()
  }
  // Static export에서는 redirects 사용 불가, 클라이언트에서 처리해야 함
  // redirects: async () => {
  //   return [
  //     {
  //       source: '/',
  //       destination: '/dashboard',
  //       permanent: true,
  //       locale: false
  //     }
  //   ]
  // }
}

export default nextConfig
