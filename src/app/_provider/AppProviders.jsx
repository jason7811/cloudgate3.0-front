'use client'

import { Toaster } from 'react-hot-toast'
import { Provider as ReduxProvider } from 'react-redux'
import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import { AuthProvider, ToastContainer } from '@/app/_provider/container'
import ThemeProvider from '@/components/_template/theme'
import { store } from '@/store'

export default function AppProviders({ children, direction, systemMode, settingsCookie, mode }) {
  return (
    <ReduxProvider store={store}>
      <AuthProvider>
        <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
          <ThemeProvider direction={direction} systemMode={systemMode}>
            <VerticalNavProvider>
              {children}
              <ToastContainer>
                <Toaster position='top-right' toastOptions={{ className: 'react-hot-toast' }} />
              </ToastContainer>
            </VerticalNavProvider>
          </ThemeProvider>
        </SettingsProvider>
      </AuthProvider>
    </ReduxProvider>
  )
}
