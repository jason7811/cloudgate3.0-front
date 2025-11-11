// Data Imports
import mockBrands from '@data/mockBrands'

const verticalMenuData = () => {
  // 브랜드 메뉴 아이템 동적 생성
  const brandMenuItems = mockBrands.map(brand => ({
    label: brand.name,
    href: `/brand/${brand.id}`
  }))

  return [
    {
      label: '대시보드',
      href: '/dashboard',
      icon: 'tabler-smart-home'
    },
    {
      label: '상담데스크',
      isSection: true,
      children: [
        {
          label: '채팅',
          href: '/consultation-desk/chat',
          icon: 'tabler-message-circle-2'
        },
        {
          label: '티켓',
          href: '/consultation-desk/ticket',
          icon: 'tabler-ticket'
        },
        {
          label: '메시지',
          href: '/consultation-desk/message',
          icon: 'tabler-send'
        }
      ]
    },
    {
      label: '워크플레이스',
      isSection: true,
      children: [
        {
          label: '상담 분석',
          icon: 'tabler-report-analytics',
          children: [
            {
              label: '티켓 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '티켓 대시보드',
                  href: '/consultation-analysis/ticket-analysis/dashboard',
                  icon: 'tabler-circle'
                },
                {
                  label: '티켓 통계',
                  href: '/consultation-analysis/ticket-analysis/statistics',
                  icon: 'tabler-circle'
                }
              ]
            },
            {
              label: '상담 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '상담 현황',
                  href: '/consultation-analysis/consultation-analysis/status',
                  icon: 'tabler-circle'
                },
                {
                  label: '상담 통계',
                  href: '/consultation-analysis/consultation-analysis/statistics',
                  icon: 'tabler-circle'
                },
                {
                  label: '상담 내역',
                  href: '/consultation-analysis/consultation-analysis/history',
                  icon: 'tabler-circle'
                },
                {
                  label: '상담사 지연 현황',
                  href: '/consultation-analysis/consultation-analysis/delay-status',
                  icon: 'tabler-circle'
                }
              ]
            },
            {
              label: '메시지 발송 통계',
              href: '/consultation-analysis/message-analysis/statistics',
              icon: 'tabler-circle'
            },
            {
              label: '성과 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '상담 평가 지표',
                  href: '/consultation-analysis/performance-analysis/evaluation-metrics',
                  icon: 'tabler-circle'
                },
                {
                  label: '상담 품질 지표',
                  href: '/consultation-analysis/performance-analysis/quality-metrics',
                  icon: 'tabler-circle'
                }
              ]
            },
            {
              label: '설문조사 통계',
              href: '/consultation-analysis/survey-analysis/statistics',
              icon: 'tabler-circle'
            },
            {
              label: '리포트 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '데이터 리포트',
                  href: '/consultation-analysis/report-analysis/data-report',
                  icon: 'tabler-circle'
                },
                {
                  label: '상담 이슈 관리',
                  href: '/consultation-analysis/report-analysis/issue-management',
                  icon: 'tabler-circle'
                }
              ]
            }
          ]
        },
        {
          label: '회원 관리',
          icon: 'tabler-user',
          children: [
            {
              label: '계정 관리',
              href: '/member-management/accounts',
              icon: 'tabler-circle'
            },
            {
              label: '역할 관리',
              href: '/member-management/roles',
              icon: 'tabler-circle'
            }
          ]
        },
        {
          label: '보안 관리',
          href: '/security',
          icon: 'tabler-lock'
        }
      ]
    },
    // 브랜드가 있을 때만 브랜드 섹션 표시
    ...(brandMenuItems.length > 0
      ? [
          {
            label: '브랜드',
            isSection: true,
            children: brandMenuItems
          }
        ]
      : [])
  ]
}

export default verticalMenuData
