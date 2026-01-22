'use client'

import { useSearchParams } from 'next/navigation'
import TypeEditView from '../_components/counsel-type-tab/TypeEditView'
import TemplateEditView from '../_components/counsel-template-tab/TemplateEditView'

function CounselEditPage() {
  const searchParams = useSearchParams()
  const tab = searchParams.get('tab')

  // tab에 따라 다른 컴포넌트 렌더링
  if (tab === 'counsel type') {
    return <TypeEditView />
  } else if (tab === 'counsel template') {
    return <TemplateEditView />
  }
  return <TypeEditView />
}

export default CounselEditPage
