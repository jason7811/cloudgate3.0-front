// Data Imports
// NOTE: `mockBrands` has been deprecated and removed from imports.
// `verticalMenuData` accepts `brands` as an argument (fallback to empty array)

// Config Imports
import themeConfig from '@configs/themeConfig'

// (previously contained an unused async workplaceInfo helper and related imports)

const verticalMenuData = (brands = []) => {
  // 브랜드 메뉴 아이템 동적 생성 (brands 인자를 통해 외부에서 공급 가능)
  const brandMenuItems = (brands || []).map(brand => ({
    label: brand.name,
    href: `/brand?brandId=${brand.id}`,
    exactMatch: false,
    activeUrl: `/brand`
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
          href: '/consultation-desk/tickets/my-tickets',
          icon: 'tabler-ticket',
          exactMatch: false,
          activeUrl: '/consultation-desk/tickets'
        },
        {
          label: '메시지',
          href: '/consultation-desk/messages/history',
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
                  href: '/workplace/consultation-analysis/ticket-analysis/dashboard'
                },
                {
                  label: '티켓 통계',
                  href: '/workplace/consultation-analysis/ticket-analysis/statistics'
                }
              ]
            },
            {
              label: '상담 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '상담 현황',
                  href: '/workplace/consultation-analysis/consultation-analysis/status'
                },
                {
                  label: '상담 통계',
                  href: '/workplace/consultation-analysis/consultation-analysis/statistics'
                },
                {
                  label: '상담 내역',
                  href: '/workplace/consultation-analysis/consultation-analysis/history'
                },
                {
                  label: '상담사 지연 현황',
                  href: '/workplace/consultation-analysis/consultation-analysis/delay-status'
                }
              ]
            },
            {
              label: '메시지 발송 통계',
              href: '/workplace/consultation-analysis/message-analysis/statistics',
              icon: 'tabler-circle'
            },
            {
              label: '성과 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '상담 평가 지표',
                  href: '/workplace/consultation-analysis/performance-analysis/evaluation-metrics'
                },
                {
                  label: '상담 품질 지표',
                  href: '/workplace/consultation-analysis/performance-analysis/quality-metrics'
                }
              ]
            },
            {
              label: '설문조사 통계',
              href: '/workplace/consultation-analysis/survey-analysis/statistics',
              icon: 'tabler-circle'
            },
            {
              label: '리포트 분석',
              icon: 'tabler-circle',
              children: [
                {
                  label: '데이터 리포트',
                  href: '/workplace/consultation-analysis/report-analysis/data-report'
                },
                {
                  label: '상담 이슈 관리',
                  href: '/workplace/consultation-analysis/report-analysis/issue-management'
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
              href: '/workplace/member-management/accounts',
              icon: 'tabler-circle'
            },
            {
              label: '역할 관리',
              href: '/workplace/member-management/roles',
              icon: 'tabler-circle'
            }
          ]
        },
        {
          label: '보안 관리',
          href: '/workplace/security',
          icon: 'tabler-lock'
        }
      ]
    },
    {
      label: '하이마트 API',
      isSection: true,
      children: [
        {
          label: 'HIMART API',
          href: '/himartapi',
          icon: 'tabler-api'
        }
      ]
    },
    

    // 브랜드가 있을 때만 브랜드 섹션 표시
    ...(brandMenuItems.length > 0
      ? [
          {
            label: `${themeConfig.brandLabel}`,
            isSection: true,
            children: brandMenuItems
          }
        ]
      : [])
  ]
}

export default verticalMenuData
