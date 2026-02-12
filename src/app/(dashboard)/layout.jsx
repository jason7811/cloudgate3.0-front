// React Imports
import { Suspense } from 'react'

// MUI Imports
import Button from '@mui/material/Button'

// Layout Imports
import LayoutWrapper from '@layouts/LayoutWrapper'
import VerticalLayout from '@layouts/VerticalLayout'
import HorizontalLayout from '@layouts/HorizontalLayout'

// Component Imports
import Navigation from '@/components/_template/layout/vertical/Navigation'
import Header from '@/components/_template/layout/horizontal/Header'
import Navbar from '@/components/_template/layout/vertical/Navbar'
import VerticalFooter from '@/components/_template/layout/vertical/Footer'
import HorizontalFooter from '@/components/_template/layout/horizontal/Footer'
import ScrollToTop from '@core/components/scroll-to-top'

// Util Imports
import { AuthInit } from '../_provider/container'

// Static export 상수 (불필요한 리렌더링 방지)
const MODE = 'light'
const SYSTEM_MODE = 'light'

const Layout = props => {
  const { children } = props

  return (
    <>
      <LayoutWrapper
        systemMode={SYSTEM_MODE}
        verticalLayout={
          <VerticalLayout
            navigation={
              <Suspense fallback={<div />}>
                <Navigation mode={MODE} />
              </Suspense>
            }
            navbar={<Navbar />}
            footer={<VerticalFooter />}
          >
            {children}
          </VerticalLayout>
        }
        horizontalLayout={
          <HorizontalLayout header={<Header />} footer={<HorizontalFooter />}>
            {children}
          </HorizontalLayout>
        }
      />
      <ScrollToTop className='mui-fixed'>
        <Button variant='contained' className='is-10 bs-10 rounded-full p-0 min-is-0 flex items-center justify-center'>
          <i className='tabler-arrow-up' />
        </Button>
      </ScrollToTop>
    </>
  )
}

export default Layout
