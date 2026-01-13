import { getBrands } from '@/data/mockBrands'
import ChatCounselClient from './_components/ChatCounselClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function ChatCounselPage() {
  return <ChatCounselClient />
}
