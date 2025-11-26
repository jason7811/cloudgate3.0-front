// MUI Imports
import InitColorSchemeScript from '@mui/material/InitColorSchemeScript'

// Third-party Imports
import 'react-perfect-scrollbar/dist/css/styles.css'

// Util Imports
import { getSystemMode, getMode, getSettingsFromCookie } from '@core/utils/serverHelpers'

// Style Imports
import '@/app/globals.css'

// Generated Icon CSS Imports
import '@assets/iconify-icons/generated-icons.css'

import AppProviders from '@/app/_provider/AppProviders'

export const metadata = {
  title: 'HiMart',
  description: 'HiMart'
}

const RootLayout = async props => {
  const { children } = props

  // Vars
  const systemMode = await getSystemMode()
  const direction = 'ltr'
  const settingsCookie = await getSettingsFromCookie()
  const mode = await getMode()

  return (
    <html id='__next' lang='en' dir={direction} suppressHydrationWarning>
      <body className='flex is-full min-bs-full flex-auto flex-col'>
        <InitColorSchemeScript attribute='data' defaultMode={systemMode} />
        <AppProviders direction={direction} systemMode={systemMode} settingsCookie={settingsCookie} mode={mode}>
          {children}
        </AppProviders>
      </body>
    </html>
  )
}

export default RootLayout
