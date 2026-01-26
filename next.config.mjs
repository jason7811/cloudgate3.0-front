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
  // 개발 환경에서만 외부 API CORS 문제 해결을 위한 프록시 설정
  // 프로덕션 빌드(output: 'export')에서는 작동하지 않음
  async rewrites() {
    return [
      {
        source: '/aichatapi/:path*',
        destination: 'http://tess.himart.co.kr:80/aichatapi/:path*'
      }
    ]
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
