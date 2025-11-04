// 축소된 네비게이션바용 메뉴 데이터
// 이 파일에서 축소된 상태일 때 표시할 메뉴 항목들을 정의합니다.
const collapsedMenuData = () => [
  {
    label: '채팅 상담 데스크',
    icon: 'tabler-messages',
    href: '/consultation-desk/chat'
  },
  {
    label: '티켓',
    icon: 'tabler-ticket',
    href: '/consultation-desk/tickets/my-tickets'
  },
  {
    label: '메시지',
    icon: 'tabler-message',
    href: '/consultation-desk/messages/send'
  }
]

export default collapsedMenuData
