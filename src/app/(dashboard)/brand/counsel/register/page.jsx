'use client'

import { useSearchParams } from 'next/navigation'
import TypeRegisterView from '../_components/counsel-type-tab/TypeRegisterView'
import TemplateRegisterView from '../_components/counsel-template-tab/TemplateRegisterView'

function CounselRegisterPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')

  // tab에 따라 다른 컴포넌트 렌더링
  if (tab === 'counsel type') {
    return <TypeRegisterView />
  } else if (tab === 'counsel template') {
    return <TemplateRegisterView />
  }
  return <TypeRegisterView />
}

export default CounselRegisterPage
