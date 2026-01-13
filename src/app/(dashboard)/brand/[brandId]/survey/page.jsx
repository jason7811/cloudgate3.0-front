import { getBrands } from '@/data/mockBrands'
import SurveyClient from './_components/SurveyClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

export default function SurveyPage() {
  return <SurveyClient />
}
