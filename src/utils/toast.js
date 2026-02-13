import toast from 'react-hot-toast'

import GuideToast from '@/components/toast/GuideToast'
import RefreshToast from '@/components/toast/RefreshToast'

/**
 * 토스트 전역 옵션 (Toaster position 등)
 * - position: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
 */
export const toastOptions = {
  position: 'top-center'
}

/**
 * Refresh 모드 토스트
 * 가로 760px, 배경색 primary.main
 */
export const toastRefresh = (
  message,
  { leftIcon = 'tabler-alert-circle', rightIcon = 'tabler-refresh', duration = Infinity, ...options } = {}
) => {
  return toast.custom(
    t => (
      <RefreshToast message={message} leftIcon={leftIcon} rightIcon={rightIcon} onClose={() => toast.dismiss(t.id)} />
    ),
    {
      className: 'toast-refresh',
      duration,
      ...options
    }
  )
}

/**
 * Guide 모드 토스트
 * 가로 310px, 배경색 background.paper
 */
export const toastGuide = ({ title, content, icon = 'tabler-alert-triangle', duration = 3000, ...options } = {}) => {
  return toast.custom(
    t => <GuideToast title={title} content={content} icon={icon} onClose={() => toast.dismiss(t.id)} />,
    {
      className: 'toast-guide',
      duration,
      ...options
    }
  )
}

// 기본 toast도 export (하위 호환성)
export { toast }
export default toast
