// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import BlankLayout from '@layouts/BlankLayout'

// Util Imports
import { getSystemMode } from '@core/utils/serverHelpers'

const Layout = async props => {
  const { children } = props

  // Vars
  const systemMode = await getSystemMode()

  return (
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
  )
}

export default Layout
