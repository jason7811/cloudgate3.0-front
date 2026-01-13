import { getBrands } from '@/data/mockBrands'
import AiServiceEditClient from './_components/AiServiceEditClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

async function AiServiceEditPage({ params }) {
  const { brandId } = await params
  return <AiServiceEditClient brandId={brandId} />
}

export default AiServiceEditPage
