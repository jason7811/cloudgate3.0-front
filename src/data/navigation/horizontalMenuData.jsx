const horizontalMenuData = () => [
  {
    label: '대시보드',
    href: '/dashboard/profile',
    icon: 'tabler-layout-dashboard'
  },
  {
    label: '상담데스크',
    icon: 'tabler-message-circle',
    children: [
      {
        label: '채팅상담데스크',
        href: '/consultation-desk/chat',
        icon: 'tabler-message'
      },
      {
        label: '티켓',
        icon: 'tabler-ticket',
        children: [
          {
            label: '나에게 할당된 티켓',
            href: '/consultation-desk/tickets/my-tickets',
            icon: 'tabler-user-check'
          },
          {
            label: '전체 티켓',
            href: '/consultation-desk/tickets/all-tickets',
            icon: 'tabler-tickets'
          }
        ]
      },
      {
        label: '메시지',
        icon: 'tabler-send',
        children: [
          {
            label: '메시지 발송',
            href: '/consultation-desk/messages/send',
            icon: 'tabler-send-2'
          },
          {
            label: '메시지 템플릿',
            href: '/consultation-desk/messages/_templates',
            icon: 'tabler-file-text'
          },
          {
            label: '메시지 발송 내역',
            href: '/consultation-desk/messages/history',
            icon: 'tabler-history'
          }
        ]
      }
    ]
  },
  {
    label: '상담 분석',
    icon: 'tabler-chart-bar',
    children: [
      {
        label: '티켓 분석',
        icon: 'tabler-analyze',
        children: [
          {
            label: '티켓 대시보드',
            href: '/consultation-analysis/ticket-analysis/dashboard',
            icon: 'tabler-dashboard'
          },
          {
            label: '티켓 통계',
            href: '/consultation-analysis/ticket-analysis/statistics',
            icon: 'tabler-chart-pie'
          }
        ]
      },
      {
        label: '상담 분석',
        icon: 'tabler-user-check',
        children: [
          {
            label: '상담 현황',
            href: '/consultation-analysis/consultation-analysis/status',
            icon: 'tabler-activity'
          },
          {
            label: '상담 통계',
            href: '/consultation-analysis/consultation-analysis/statistics',
            icon: 'tabler-chart-bar'
          },
          {
            label: '상담 내역',
            href: '/consultation-analysis/consultation-analysis/history',
            icon: 'tabler-list'
          },
          {
            label: '상담사 지연 현황',
            href: '/consultation-analysis/consultation-analysis/delay-status',
            icon: 'tabler-clock'
          }
        ]
      },
      {
        label: '메시지 분석',
        icon: 'tabler-message-analytics',
        children: [
          {
            label: '메시지 발송 통계',
            href: '/consultation-analysis/message-analysis/statistics',
            icon: 'tabler-chart-line'
          }
        ]
      },
      {
        label: '성과 분석',
        icon: 'tabler-trophy',
        children: [
          {
            label: '상담 평가 지표',
            href: '/consultation-analysis/performance-analysis/evaluation-metrics',
            icon: 'tabler-star'
          },
          {
            label: '상담 품질 지표',
            href: '/consultation-analysis/performance-analysis/quality-metrics',
            icon: 'tabler-award'
          }
        ]
      },
      {
        label: '설문조사 분석',
        icon: 'tabler-clipboard-data',
        children: [
          {
            label: '설문조사 통계',
            href: '/consultation-analysis/survey-analysis/statistics',
            icon: 'tabler-chart-donut'
          }
        ]
      },
      {
        label: '리포트 분석',
        icon: 'tabler-file-report',
        children: [
          {
            label: '데이터 리포트',
            href: '/consultation-analysis/report-analysis/data-report',
            icon: 'tabler-file-analytics'
          },
          {
            label: '상담 이슈 관리',
            href: '/consultation-analysis/report-analysis/issue-management',
            icon: 'tabler-alert-triangle'
          }
        ]
      }
    ]
  },
  {
    label: '회원 관리',
    icon: 'tabler-users',
    children: [
      {
        label: '계정 관리',
        href: '/member-management/accounts',
        icon: 'tabler-user'
      },
      {
        label: '역할 관리',
        href: '/member-management/roles',
        icon: 'tabler-shield'
      },
      {
        label: '상담사 근태 관리',
        href: '/member-management/attendance',
        icon: 'tabler-calendar'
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
        icon: 'tabler-building',
        children: [
          {
            label: '기본 설정',
            href: '/brand-settings/brand-management/basic',
            icon: 'tabler-settings-2'
          },
          {
            label: '상담 공지사항 설정',
            href: '/brand-settings/brand-management/notice',
            icon: 'tabler-bell'
          }
        ]
      },
      {
        label: '연동 관리',
        icon: 'tabler-plug',
        children: [
          {
            label: '채널 연동',
            href: '/brand-settings/integration-management/channels',
            icon: 'tabler-world'
          }
        ]
      },
      {
        label: '채팅 상담 관리',
        icon: 'tabler-message-dots',
        children: [
          {
            label: '자동 메시지',
            href: '/brand-settings/chat-consultation-management/auto-messages',
            icon: 'tabler-robot'
          },
          {
            label: '상담 분류',
            href: '/brand-settings/chat-consultation-management/consultation-categories',
            icon: 'tabler-category'
          }
        ]
      },
      {
        label: '상담 관리',
        icon: 'tabler-headset',
        children: [
          {
            label: '상담 배분',
            href: '/brand-settings/consultation-management/distribution',
            icon: 'tabler-users-group'
          },
          {
            label: '상담 유형',
            href: '/brand-settings/consultation-management/types',
            icon: 'tabler-list-check'
          },
          {
            label: '상담 템플릿',
            href: '/brand-settings/consultation-management/_templates',
            icon: 'tabler-template'
          }
        ]
      },
      {
        label: '설문조사 관리',
        icon: 'tabler-clipboard-check',
        children: [
          {
            label: '설문조사 설정',
            href: '/brand-settings/survey-management/settings',
            icon: 'tabler-settings'
          },
          {
            label: '설문조사 진행상태',
            href: '/brand-settings/survey-management/progress',
            icon: 'tabler-progress'
          }
        ]
      }
    ]
  }
]

export default horizontalMenuData
