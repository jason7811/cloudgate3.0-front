'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'

/* brand API Imports */
import api from '@/api/brandApi'

/* PageContents Imports */
import {
  GeneralSettingForm,
  ConsultingScheduleForm,
  WaitingGuideForm,
  WorkScheduleForm,
  VertificationSettingForm,
  DeleteBrandForm
} from '@/app/(dashboard)/brand/brand-manager/_components/base-setting-tab'

function BaseSetting() {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [baseSetting, setBaseSetting] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const [basicInfo, setBasicInfo] = useState({})

  useEffect(() => {
    if (!brandId) return

    const fetchBaseSetting = async () => {
      try {
        setLoading(true)

        const res = await api.brandManagement().getBrandSettings({ brandId })

        setBaseSetting(res.data)
        console.log('진입해서 처음 치는 api 응답값 baseSetting : ', res.data)

        setBasicInfo({
          brandName: res.data.name,
          ticketSymbol: res.data.ticketSymbol,
          homepageUrl: res.data.homepageUrl,
          businessName: res.data.brandInfo ? res.data.brandInfo.businessName : null,
          businessNumber: res.data.brandInfo ? res.data.brandInfo.businessNumber : null,
          businessLicense: res.data.brandInfo ? res.data.brandInfo.businessLicense : null,
          brandIcon: res.data.brandIcon ? res.data.brandIcon : '',
          introduce: res.data.introduce
        })

        console.log('진입해서 처음 치는 api 응답값 basicInfo : ', basicInfo) // 이렇게 바로 세팅해서는 타이밍상 불러올 수 없다
      } catch (e) {
        console.error(e)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchBaseSetting()
  }, [brandId])

  useEffect(() => {
    console.log('basicInfo 변경됨:', basicInfo)
  }, [basicInfo])

  if (loading) return null // 또는 Skeleton
  if (error) return null // 또는 Error UI

  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm baseData={basicInfo} />
      <ConsultingScheduleForm schedule={baseSetting.consultingSchedule} />
      <WaitingGuideForm guide={baseSetting.waitingGuide} />
      <WorkScheduleForm workSchedule={baseSetting.workSchedule} />
      <VertificationSettingForm verification={baseSetting.verification} />
      <DeleteBrandForm brandId={brandId} />
    </Grid>
  )
}

export default BaseSetting
