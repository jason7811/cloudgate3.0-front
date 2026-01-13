import { getBrands } from '@/data/mockBrands'
import BrandPageClient from './_components/BrandPageClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function BrandPage() {
  return <BrandPageClient />
}
