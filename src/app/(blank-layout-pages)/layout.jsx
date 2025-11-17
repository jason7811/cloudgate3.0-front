// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import Providers from '@/components/_template/Providers'
import BlankLayout from '@layouts/BlankLayout'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

const Layout = async props => {
  const { children } = props

  // Vars
  const direction = 'ltr'
  const systemMode = await getSystemMode()

  return (
    <Providers direction={direction}>
      <BlankLayout systemMode={systemMode}>
        <Box
          sx={{
            minHeight: '100svh',
            display: 'grid',
            placeItems: 'center',
            p: 2
          }}
        >
          {children}
        </Box>
      </BlankLayout>
    </Providers>
  )
}

export default Layout
