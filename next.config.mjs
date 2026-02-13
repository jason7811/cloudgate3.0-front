import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const pkg = require('./package.json')

/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: process.env.BASEPATH,
  // 클라이언트에서 표시할 빌드 버전 정보 (UserDropdown 등)
  env: {
    NEXT_PUBLIC_APP_VERSION: pkg.version,
    NEXT_PUBLIC_BUILD_ID: 'build-' + Date.now()
  },
  // false: /onlineapi/* 요청이 .../list, .../summary 로 전달되어 백엔드 404 방지 (true면 Next가 / 붙여 리다이렉트)
  trailingSlash: false,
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
  // basePath 사용 시 source는 전체 경로(prefix 포함)와 매칭되므로 prefix 포함.
  async rewrites() {
    if (process.env.NODE_ENV === 'development') {
      const prefix = process.env.BASEPATH || ''
      const withPrefix = (path) => (prefix ? `${prefix.replace(/\/$/, '')}${path}` : path)
      return [
        {
          source: withPrefix('/aichatapi/:path*'),
          destination: 'https://tess.himart.co.kr/aichatapi/:path*'
        },
        {
          source: withPrefix('/onlineapi/:path*'),
          destination: 'http://aigateway-dev.e-himart.co.kr:8000/:path*'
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
