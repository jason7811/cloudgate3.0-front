import { getBrands } from '@/data/mockBrands'
import BrandManagerClient from './_components/BrandManagerClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function BrandManagerPage() {
  return <BrandManagerClient />
}
