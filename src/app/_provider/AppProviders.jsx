'use client'

import { Toaster } from 'react-hot-toast'
import { Provider as ReduxProvider } from 'react-redux'

import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import { ToastContainer } from '@/app/_provider/container'
import { toastOptions } from '@/utils/toast'
import ThemeProvider from '@/components/_template/theme'
import { store } from '@/store'
import AuthProvider from '@/app/_provider/AuthProvider'
import SocketController from '@/app/_provider/SocketController'

export default function ClientProviders({ children, direction, systemMode, settingsCookie, mode }) {
  return (
    <ReduxProvider store={store}>
      <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
        <ThemeProvider direction={direction} systemMode={systemMode}>
          <AuthProvider>
            <SocketController />
            <VerticalNavProvider>
              {children}
              <ToastContainer>
                <Toaster position={toastOptions.position} toastOptions={{ className: 'react-hot-toast' }} />
              </ToastContainer>
            </VerticalNavProvider>
          </AuthProvider>
        </ThemeProvider>
      </SettingsProvider>
    </ReduxProvider>
  )
}
