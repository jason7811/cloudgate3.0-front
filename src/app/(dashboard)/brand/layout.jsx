import { Suspense } from 'react'

import { BrandLayoutWrapper } from '@brand/components'

const layout = ({ children }) => {
  return (
    <Suspense fallback={<div>로딩 중...</div>}>
      <BrandLayoutWrapper>{children}</BrandLayoutWrapper>
    </Suspense>
  )
}

export default layout
