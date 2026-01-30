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

const RootLayout = props => {
  const { children } = props

  // Vars - Static export에서는 기본값 사용
  const systemMode = 'light'
  const direction = 'ltr'
  const settingsCookie = {}
  const mode = 'light'

  return (
    <html id='__next' lang='en' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <ClientProviders direction={direction} systemMode={systemMode} settingsCookie={settingsCookie} mode={mode}>
          {children}
        </ClientProviders>
      </body>
    </html>
  )
}

export default RootLayout
