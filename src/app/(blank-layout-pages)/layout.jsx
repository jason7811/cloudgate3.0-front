// MUI Imports
import Box from '@mui/material/Box'

// Component Imports
import BlankLayout from '@layouts/BlankLayout'

// Static export 상수 (불필요한 리렌더링 방지)
const SYSTEM_MODE = 'light'

const Layout = props => {
  const { children } = props

  return (
    <BlankLayout systemMode={SYSTEM_MODE}>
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
