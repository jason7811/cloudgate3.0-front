// Config Imports
import themeConfig from '@configs/themeConfig'

// 브랜드 TabBox 데이터
const tabBoxData = [
  {
    value: 'brand manage',
    label: `${themeConfig.brandLabel} 관리`,
    route: 'brand-manager', // URL 경로 매핑
    children: [
      { value: 'default setting', label: '기본 설정' },
      { value: 'counsel notification', label: '상담 공지사항' }
    ]
  },
  {
    value: 'channel integrate',
    label: '채널 연동',
    route: 'channel'
  },
  {
    value: 'chat counsel manage',
    label: '채팅 상담 관리',
    route: 'chat-counsel',
    children: [
      {
        value: 'counsel category',
        label: '상담 분류'
      },
      {
        value: 'counsel distribution',
        label: '상담 배분'
      },
      {
        value: 'auto message',
        label: '자동 메시지'
      }
    ]
  },
  {
    value: 'counsel manage',
    label: '상담 관리',
    route: 'counsel',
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
    value: 'ai service',
    label: 'AI 상담 서비스 관리',
    route: 'ai-service',
    children: [
      {
        value: 'ai faq',
        label: 'AI FAQ 어시스턴트',
        children: [{ value: 'edit', label: 'AI FAQ 어시스턴트 수정', route: 'edit' }]
      },
      { value: 'ai chatbot', label: 'AI 챗봇 설정' }
    ]
  },
  {
    value: 'survey',
    label: '설문조사 관리',
    route: 'survey',
    children: [
      {
        value: 'survey setting',
        label: '설문조사 설정'
      },
      {
        value: 'survey register',
        label: '설문조사 등록'
      },
      {
        value: 'survey progress',
        label: '설문조사 진행 상태'
      }
    ]
  }
]

export default tabBoxData
