'use client'

// Third-party Imports
import styled from '@emotion/styled'

// Util Imports
import { commonLayoutClasses, verticalLayoutClasses } from '@layouts/utils/layoutClasses'

const StyledContentWrapper = styled.div`
  &:has(.${verticalLayoutClasses.content}>.${commonLayoutClasses.contentHeightFixed}) {
    max-block-size: 100dvh;
  }

  /* 상담 데스크 채팅 등: 뷰포트에 맞춰 페이지 스크롤 없음 */
  &:has(.${verticalLayoutClasses.content} [data-fit-viewport]) {
    block-size: 100dvh;
    max-block-size: 100dvh;
  }
`

export default StyledContentWrapper
