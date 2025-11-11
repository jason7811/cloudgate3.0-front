// TabBox 예제 데이터
const tabBoxData = [
  {
    value: 'brand manage',
    label: '브랜드 관리',
    children: [
      { value: 'default setting', label: '기본 설정' },
      { value: 'counsel notification', label: '상담 공지' }
    ]
  },
  { value: 'chat integrate', label: '채널 연동' },
  {
    value: 'chat counsel manage',
    label: '채팅 상담 관리',
    children: [
      {
        value: 'auto message',
        label: '자동 메시지'
      },
      {
        value: 'counsel category',
        label: '상담 분류'
      }
    ]
  },
  {
    value: 'counsel manage',
    label: '상담 관리',
    children: [
      {
        value: 'counsel distribution',
        label: '상담 배분'
      },
      {
        value: 'counsel type',
        label: '상담 유형'
      },
      {
        value: 'counsel template',
        label: '상담 템플릿'
      }
    ]
  },
  {
    value: 'survey',
    label: '설문조사 관리',
    children: [
      {
        value: 'survey setting',
        label: '설문조사 설정'
      },
      {
        value: 'survey progress',
        label: '설문조사 진행 상태'
      }
    ]
  }
]

/**
 * 부모 탭 value를 URL slug로 변환
 * 예: 'brand manage' → 'brand-manage'
 */
export const valueToSlug = value => {
  return value.toLowerCase().replace(/\s+/g, '-')
}

/**
 * URL slug를 부모 탭 value로 변환
 * 예: 'brand-manage' → 'brand manage'
 */
export const slugToValue = slug => {
  return slug.replace(/-/g, ' ')
}

/**
 * 부모 탭 value로 부모 탭 데이터 찾기
 */
export const findParentTab = value => {
  return tabBoxData.find(tab => tab.value === value)
}

/**
 * 첫 번째 부모 탭의 slug 반환
 */
export const getFirstParentTabSlug = () => {
  return valueToSlug(tabBoxData[0].value)
}

export default tabBoxData
