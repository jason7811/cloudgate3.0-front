import { getBrands } from '@/data/mockBrands'
import AiServiceClient from './_components/AiServiceClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function AiServicePage() {
  return <AiServiceClient />
}
