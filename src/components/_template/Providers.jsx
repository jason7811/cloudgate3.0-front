'use client'

// Context Imports
import { VerticalNavProvider } from '@menu/contexts/verticalNavContext'
import { SettingsProvider } from '@core/contexts/settingsContext'
import ThemeProvider from '@/components/_template/theme'

// Config Imports
import themeConfig from '@configs/themeConfig'

const Providers = props => {
  const { children, direction } = props

  const mode = themeConfig.mode
  const settingsCookie = {}
  const systemMode = mode === 'system' ? 'light' : mode

  return (
    <VerticalNavProvider>
      <SettingsProvider settingsCookie={settingsCookie} mode={mode}>
        <ThemeProvider direction={direction} systemMode={systemMode}>
          {children}
        </ThemeProvider>
      </SettingsProvider>
    </VerticalNavProvider>
  )
}

export default Providers
