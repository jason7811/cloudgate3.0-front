import { getBrands } from '@/data/mockBrands'
import ChannelClient from './_components/ChannelClient'

// Static export를 위한 generateStaticParams
export async function generateStaticParams() {
  const brands = await getBrands()
  return brands.map(brand => ({
    brandId: brand.id
  }))
}

async function ChannelPage({ params }) {
  const { brandId } = await params
  return <ChannelClient brandId={brandId} />
}

export default ChannelPage
