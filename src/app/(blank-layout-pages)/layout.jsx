// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import BlankLayout from '@layouts/BlankLayout'

const Layout = props => {
  const { children } = props

  // Vars - Static export에서는 기본값 사용
  const systemMode = 'light'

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
