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
  },
  // 개발 환경 전용 rewrites: 정적 export 환경에서는 적용되지 않으므로
  // 빌드 시 Next 경고를 없애기 위해 개발 전용으로 분기 처리합니다.
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      return [
        {
          source: '/aichatapi/:path*',
          destination: 'http://tess.himart.co.kr:80/aichatapi/:path*'
        }
      ]
    }
    // production (static export)에서는 빈 배열 반환
    return []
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
