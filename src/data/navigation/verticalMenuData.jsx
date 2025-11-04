const verticalMenuData = () => [
  {
    label: '상담데스크',
    icon: 'tabler-message-circle',
    href: '/consultation-desk'
  },
  {
    label: '대시보드',
    href: '/dashboard/profile',
    icon: 'tabler-home'
  },
  {
    label: '상담 분석',
    icon: 'tabler-report',
    children: [
      {
        label: '티켓 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '티켓 대시보드',
            href: '/consultation-analysis/ticket-analysis/dashboard'
          },
          {
            label: '티켓 통계',
            href: '/consultation-analysis/ticket-analysis/statistics'
          }
        ]
      },
      {
        label: '상담 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '상담 현황',
            href: '/consultation-analysis/consultation-analysis/status'
          },
          {
            label: '상담 통계',
            href: '/consultation-analysis/consultation-analysis/statistics'
          },
          {
            label: '상담 내역',
            href: '/consultation-analysis/consultation-analysis/history'
          },
          {
            label: '상담사 지연 현황',
            href: '/consultation-analysis/consultation-analysis/delay-status'
          }
        ]
      },
      {
        label: '메시지 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '메시지 발송 통계',
            href: '/consultation-analysis/message-analysis/statistics'
          }
        ]
      },
      {
        label: '성과 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '상담 평가 지표',
            href: '/consultation-analysis/performance-analysis/evaluation-metrics'
          },
          {
            label: '상담 품질 지표',
            href: '/consultation-analysis/performance-analysis/quality-metrics'
          }
        ]
      },
      {
        label: '설문조사 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '설문조사 통계',
            href: '/consultation-analysis/survey-analysis/statistics'
          }
        ]
      },
      {
        label: '리포트 분석',
        icon: 'tabler-point',
        children: [
          {
            label: '데이터 리포트',
            href: '/consultation-analysis/report-analysis/data-report'
          },
          {
            label: '상담 이슈 관리',
            href: '/consultation-analysis/report-analysis/issue-management'
          }
        ]
      }
    ]
  },
  {
    label: '회원 관리',
    icon: 'tabler-user-plus',
    children: [
      {
        label: '계정 관리',
        href: '/member-management/accounts',
        icon: 'tabler-point'
      },
      {
        label: '역할 관리',
        href: '/member-management/roles',
        icon: 'tabler-point'
      },
      {
        label: '상담사 근태 관리',
        href: '/member-management/attendance',
        icon: 'tabler-point'
      }
    ]
  },
  {
    label: '보안 관리',
    href: '/security',
    icon: 'tabler-lock'
  },
  {
    label: '브랜드 설정',
    icon: 'tabler-settings',
    children: [
      {
        label: '브랜드 관리',
        icon: 'tabler-point',
        children: [
          {
            label: '기본 설정',
            href: '/brand-settings/brand-management/basic'
          },
          {
            label: '상담 공지 설정',
            href: '/brand-settings/brand-management/notice'
          }
        ]
      },
      {
        label: '연동 관리',
        icon: 'tabler-point',
        children: [
          {
            label: '채널 연동',
            href: '/brand-settings/integration-management/channels'
          }
        ]
      },
      {
        label: '채팅 상담 관리',
        icon: 'tabler-point',
        children: [
          {
            label: '자동 메시지',
            href: '/brand-settings/chat-consultation-management/auto-messages'
          },
          {
            label: '상담 분류',
            href: '/brand-settings/chat-consultation-management/consultation-categories'
          }
        ]
      },
      {
        label: '상담 관리',
        icon: 'tabler-point',
        children: [
          {
            label: '상담 배분',
            href: '/brand-settings/consultation-management/distribution'
          },
          {
            label: '상담 유형',
            href: '/brand-settings/consultation-management/types'
          },
          {
            label: '상담 템플릿',
            href: '/brand-settings/consultation-management/templates'
          }
        ]
      },
      {
        label: '설문조사 관리',
        icon: 'tabler-point',
        children: [
          {
            label: '설문조사 설정',
            href: '/brand-settings/survey-management/settings'
          },
          {
            label: '설문조사 진행상태',
            href: '/brand-settings/survey-management/progress'
          }
        ]
      }
    ]
  }
]

export default verticalMenuData
