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
import { BreakpointDebugTrigger } from '@/components/debug'

// Util Imports
import { AuthInit } from '../_provider/container'

const Layout = props => {
  const { children } = props

  // Vars - Static export에서는 기본값 사용
  const mode = 'light'
  const systemMode = 'light'

  return (
    <>
      <LayoutWrapper
        systemMode={systemMode}
        verticalLayout={
          <VerticalLayout
            navigation={
              <Suspense fallback={<div />}>
                <Navigation mode={mode} />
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
      {/* URL에 ?debug=breakpoint 있을 때만 창 크기·breakpoint 표시 (전체 대시보드 페이지 공통) */}
      <Suspense fallback={null}>
        <BreakpointDebugTrigger />
      </Suspense>
    </>
  )
}

export default Layout
