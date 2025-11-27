import { redirect } from 'next/navigation'
import tabBoxData from '@brand/config/tabBoxData'

export default function BrandPage({ params }) {
  // 첫 번째 탭으로 리다이렉트
  const firstTabRoute = tabBoxData[0]?.route || 'brand-manager'
  redirect(`/brand/${params.brandId}/${firstTabRoute}`)
}
