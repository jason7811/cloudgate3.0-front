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
  const DAY_CODE_MAP = {
    MONDAY: 'mon',
    TUESDAY: 'tue',
    WEDNESDAY: 'wed',
    THURSDAY: 'thu',
    FRIDAY: 'fri',
    SATURDAY: 'sat',
    SUNDAY: 'sun'
  }

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')

  const [baseSetting, setBaseSetting] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  // 기본 설정
  const [basicInfo, setBasicInfo] = useState({})
  // 상담 운영 일정
  const [workingScheduleInfo, setWorkingScheduleInfo] = useState({})

  // 휴무/근무일 관리
  const [workSchedule, setWorkSchedule] = useState([])

  // 상담 대기 안내 설정
  const [waitingGuide, setWaitingGuide] = useState(false)

  // 고객 본인 인증 설정
  const [customerAuth, setCustomerAuth] = useState({})

  const mapApiScheduleToForm = apiSchedules => {
    if (!Array.isArray(apiSchedules)) return []

    // 1. groupKey 기준으로 묶기
    const grouped = apiSchedules.reduce((acc, cur) => {
      const key = cur.groupKey
      if (!acc[key]) acc[key] = []
      acc[key].push(cur)
      return acc
    }, {})

    // 2. ScheduleForm용 구조로 변환
    return Object.entries(grouped).map(([groupKey, items], index) => {
      const days = items.map(item => DAY_CODE_MAP[item.workingType.code]).join(',')

      const start = items[0].startTime.slice(0, 5)
      const end = items[0].endTime.slice(0, 5)

      const is24Hours = items[0].startTime === '00:00:00' && items[0].endTime === '23:59:59'

      return {
        id: groupKey || index,
        days,
        startTime: start,
        endTime: end,
        is24Hours,
        anchorEl: null
      }
    })
  }

  useEffect(() => {
    if (!brandId) return

    const fetchBaseSetting = async () => {
      try {
        setLoading(true)

        const res = await api.brandManagement().getBrandSettings({ brandId })
        const { data } = res
        const auth = data.authentication

        setBaseSetting(res.data)
        // console.log('진입해서 처음 치는 api 응답값 baseSetting : ', res.data)

        // 기본 설정
        setBasicInfo({
          brandName: data.name,
          ticketSymbol: data.ticketSymbol,
          homepageUrl: data.homepageUrl,
          businessName: data.brandInfo?.businessName ?? null,
          businessNumber: data.brandInfo?.businessNumber ?? null,
          businessLicense: data.brandInfo?.businessLicense ?? null,
          brandIcon: data.brandIcon ?? '',
          introduce: data.introduce
        })

        // 상담 운영 일정
        const overtimeInfo = data.workingScheduleWithOverTimeForwardDTO
        const rawSchedules = overtimeInfo.workingScheduleWithIndexAndGroupKeyDTOs ?? []

        const normalSchedules = []
        let lunchSchedule = null

        rawSchedules.forEach(item => {
          if (item.workingType?.code === 'LUNCH') {
            lunchSchedule = item
          } else {
            normalSchedules.push(item)
          }
        })

        const mappedSchedules = mapApiScheduleToForm(normalSchedules)

        setWorkingScheduleInfo({
          workingScheduleList: mappedSchedules,
          lunch: lunchSchedule
            ? {
                enabled: true,
                startTime: lunchSchedule.startTime.slice(0, 5),
                endTime: lunchSchedule.endTime.slice(0, 5)
              }
            : {
                enabled: false
              },

          outOfWorkingStatus: data.outOfWorkingStatus ?? false,
          overtimeForwardId: overtimeInfo.overtimeForwardDTO?.overtimeForwardId ?? null,
          useOvertimeMessage: overtimeInfo.overtimeForwardDTO?.USE_OVERTIME_FORWARD_MESSAGE ?? false,
          overtimeForwardMessageUrl: overtimeInfo.overtimeForwardDTO?.OVERTIME_FORWARD_MESSAGE_URL ?? '',
          workingScheduleValid: !(overtimeInfo.overtimeForwardDTO?.USE_OVERTIME_FORWARD_MESSAGE ?? false)
        })

        // 휴무 근무일 관리
        setWorkSchedule(data.scheduleManagementDTOs ?? [])

        // 상담 대기 안내 설정
        setWaitingGuide(data.waitingMessageSend ?? false)

        // 고객 본인 인증 설정
        const channelAllowInfo = {
          existKakaoTemplate: data.existKakaoTemplate ?? false,
          existSmsTemplate: data.existSmsTemplate ?? false,
          isLinkedKakao: data.isLinkedKakao ?? false,
          isLinkedSms: data.isLinkedSms ?? false
        }
        let sendChannel = auth?.authenticationNumberSendChannel?.code ?? 'SMS'
        if (!channelAllowInfo.isLinkedSms || !channelAllowInfo.existSmsTemplate) {
          sendChannel = 'KAKAO_INSTANT_MESSAGE'
        }
        if (!channelAllowInfo.isLinkedKakao || !channelAllowInfo.existKakaoTemplate) {
          sendChannel = 'SMS'
        }
        setCustomerAuth({
          useAuthentication: auth?.useAuthentication ?? false,
          useMessageOnFail: auth?.useAlternativeMessageOnFail ?? true,
          sendChannel,
          authenticationId: auth?.authenticationId ?? null,
          useWebchatRepeat: auth?.useWebchatRepeat ?? true,
          channelAllowInfo
        })

        // 지점 삭제
      } catch (e) {
        console.error(e)
        setError(true)
      } finally {
        setLoading(false)
      }
    }

    fetchBaseSetting()
  }, [brandId])

  // useEffect(() => {
  //   console.log('basicInfo 변경됨:', basicInfo)
  // }, [basicInfo])

  // useEffect(() => {
  //   console.log('waitingGuide 변경됨:', waitingGuide)
  // }, [waitingGuide])

  if (loading) return null // 또는 Skeleton
  if (error) return null // 또는 Error UI

  return (
    <Grid container direction='column' spacing={6}>
      <GeneralSettingForm baseData={basicInfo} />
      <ConsultingScheduleForm brandId={brandId} workSchedule={workingScheduleInfo} />
      <WaitingGuideForm waitingGuide={waitingGuide} />
      <WorkScheduleForm workSchedule={workSchedule} />
      <VertificationSettingForm customerAuth={customerAuth} />
      <DeleteBrandForm />
    </Grid>
  )
}

export default BaseSetting
