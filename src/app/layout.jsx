// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

/* Client-only Providers (wrapped to keep this layout a server component) */
import ClientProviders from '@/app/_provider/AppProviders'

export const metadata = {
  title: 'HiMart',
  description: 'HiMart'
}

// Static export 상수 (매번 새로운 객체 생성 방지로 불필요한 리렌더링 제거)
const STATIC_SETTINGS_COOKIE = {}
const SYSTEM_MODE = 'light'
const DIRECTION = 'ltr'
const MODE = 'light'

const RootLayout = props => {
  const { children } = props

  return (
    <html id='__next' lang='en' dir={DIRECTION} suppressHydrationWarning>
      <head>
        {/* 배포 후 캐시로 인한 구버전 노출 완화: 일부 환경에서 HTML 문서 재검증 유도 (근본 해결은 웹서버 Cache-Control) */}
        <meta httpEquiv='Cache-Control' content='no-cache, max-age=0, must-revalidate' />
      </head>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={SYSTEM_MODE} />
        <ClientProviders direction={DIRECTION} systemMode={SYSTEM_MODE} settingsCookie={STATIC_SETTINGS_COOKIE} mode={MODE}>
          {children}
        </ClientProviders>
      </body>
    </html>
  )
}

export default RootLayout
