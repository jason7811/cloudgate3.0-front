'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'

import { Box } from '@mui/material'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'
import { Radio, RadioGroup } from '@mui/material'
import Button from '@mui/material/Button'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { SelectTwc } from '@/components/forms/SelectTwc'

import workplaceApi from '@/api/workplaceApi'

import { MASKING_TOOLTIP_MSG, EXCEL_DOWNLOAD_TOOLTIP_MSG, AUTO_LOGOUT_TIME_OPTIONS } from './shared/const'
/**
 * 페이지 템플릿
 *
 * 이 파일은 다른 페이지를 만들 때 복사해서 사용할 수 있는 기본 템플릿입니다.
 * 필요한 기능에 따라 수정하여 사용하세요.
 */
export default function SecurityPage() {
  // ============================================
  // State 관리
  // ============================================
  const [applyTimeHour, setApplyTimeHour] = useState('24')
  // 기본값을 'false'로 두어 로드 전에도 라디오가 빈 상태가 되지 않도록 함
  const [twoStepLoginVerification, setTwoStepLoginVerification] = useState('false')
  const [connecttionIpConfig, setConnecttionIpConfig] = useState('false')
  const [personalMaskingConfig, setPersonalMaskingConfig] = useState('false')
  const [excelDownloadConfig, setExcelDownloadConfig] = useState('false')

  // ============================================
  // Handler 함수들
  // ============================================
  const handleTimeChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }
  }

  const handleSaved = () => {
    console.log('저장')
  }

  // ============================================
  // API 로딩 및 응답 매핑
  // ============================================
  const workplaceIdFromStore = useSelector(state => state.workplace?.userDetails?.workPlaceId)

  useEffect(() => {
    const loadSecurityOptions = async workplaceId => {
      try {
        const res = await workplaceApi.securityManagement().getWorkplaceSecurityOption({ workplaceId })
        const data = res?.data || res

        const info = data?.workPlacesInfoDTO
        if (!info) return

        // expireTime -> applyTimeHour (ex: 12 -> '12') matching AUTO_LOGOUT_TIME_OPTIONS ids
        if (typeof info.expireTime === 'number') {
          setApplyTimeHour(String(info.expireTime))
        }

        // otpType.code === 'NOT_USE' => twoStepLoginVerification = 'false'
        if (info.otpType?.code === 'NOT_USE') {
          setTwoStepLoginVerification('false')
        } else {
          setTwoStepLoginVerification('true')
        }

        // useWhiteIp false => connecttionIpConfig 'false'
        setConnecttionIpConfig(info.useWhiteIp === false ? 'false' : 'true')

        // usesPrivacyMasking false => personalMaskingConfig 'false'
        setPersonalMaskingConfig(info.usesPrivacyMasking === false ? 'false' : 'true')

        // usesExcelPassword false => excelDownloadConfig 'false'
        setExcelDownloadConfig(info.usesExcelPassword === false ? 'false' : 'true')
      } catch (err) {
        // 로드 실패 시 콘솔에 출력
        console.warn('Failed to load workplace security option', err)
      }
    }

    // 우선순위: Redux store -> localStorage(workPlaceId/workplaceId) -> window.WORKPLACE_ID
    const fallbackId =
      (typeof window !== 'undefined' &&
        (localStorage.getItem('workPlaceId') || localStorage.getItem('workplaceId') || window?.WORKPLACE_ID)) ||
      null

    const idToUse = workplaceIdFromStore || fallbackId

    if (idToUse) {
      loadSecurityOptions(idToUse)
    }
  }, [workplaceIdFromStore])
  // ============================================
  // 화면에 표시할 UI 영역
  // ============================================
  return (
    <Grid container rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader title='보안 관리' subtitle='워크플레이스에 가입된 계정의 정보 및 상태를 관리 할 수 있습니다.' />
      </Grid>

      <Grid size={12} container direction='column' rowSpacing={4}>
        <BaseCard fullWidth>
          <BaseCardContent>
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant='h6'>{'자동 로그아웃'}</Typography>
                <InfoTooltip
                  content={
                    '설정 시간 이상 서비스 동작이 없는 경우 자동 로그아웃 되며, 저장하지 않은 데이터는 삭제됩니다.'
                  }
                />
              </Box>
              <SelectTwc
                listData={{
                  id: 'applyTimeHour',
                  data: AUTO_LOGOUT_TIME_OPTIONS,
                  label: '사용 설정 시간'
                }}
                fullWidth
                value={applyTimeHour}
                callbackData={handleTimeChange}
              />
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={handleSaved}>
                저장
              </Button>
            </Box>
          </BaseCardContent>
        </BaseCard>
        <BaseCard fullWidth>
          <BaseCardContent>
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant='h6'>{'로그인 2단계 인증'}</Typography>
              </Box>
              <RadioGroup
                name='two-step-login-verification-group'
                value={twoStepLoginVerification}
                onChange={e => setTwoStepLoginVerification(e.target.value)}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='true'
                      label='사용함'
                      caption='비밀번호 외에도 일회용 인증번호를 입력하여 로그인이 가능한 이중 보안 기능으로, 모든 멤버의 계정에 2단계 인증 보안 적용'
                      control={<Radio />}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='false'
                      label='사용 안함'
                      caption='2단계 인증 미사용 시, 계정 보안이 낮아져 사용자는 강력한 비밀번호 유지와 주기적인 변경에 주의'
                      control={<Radio />}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={handleSaved}>
                저장
              </Button>
            </Box>
          </BaseCardContent>
        </BaseCard>
        <BaseCard fullWidth>
          <BaseCardContent>
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant='h6'>{'접속 IP 설정'}</Typography>
              </Box>
              <RadioGroup
                name='connecttion-ip-config-group'
                value={connecttionIpConfig}
                onChange={e => setConnecttionIpConfig(e.target.value)}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='true'
                      label='사용함'
                      caption='접속은 등록된 IP 주소로만 허용되며, 새로운 IP를 등록할 경우 이미 로그인한 회원은 재 로그인 시 해당 정책 적용'
                      control={<Radio />}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='false'
                      label='사용 안함'
                      caption='접속 IP 설정 사용 안 함으로 처리할 경우 IP 주소와 무관하게 어디서든 로그인 가능'
                      control={<Radio />}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={handleSaved}>
                저장
              </Button>
            </Box>
          </BaseCardContent>
        </BaseCard>
        <BaseCard fullWidth>
          <BaseCardContent>
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant='h6'>{'개인정보 마스킹 설정'}</Typography>
                <InfoTooltip content={MASKING_TOOLTIP_MSG.description} />
              </Box>
              <RadioGroup
                name='personal-masking-config-group'
                value={personalMaskingConfig}
                onChange={e => setPersonalMaskingConfig(e.target.value)}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='true'
                      label='사용함'
                      caption='리스트에 표시되는 고객의 개인정보가 일부 마스킹 처리되어 스크래핑 등으로 개인정보가 유출되는 것을 방지'
                      control={<Radio />}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='false'
                      label='사용 안함'
                      caption='리스트에 표시되는 고객의 개인정보가 마스킹 처리없이 전부 노출되어 개인정보 유출에 주의 필요'
                      control={<Radio />}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={handleSaved}>
                저장
              </Button>
            </Box>
          </BaseCardContent>
        </BaseCard>
        <BaseCard fullWidth>
          <BaseCardContent>
            <Grid size={12}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <Typography variant='h6'>{'엑셀 파일 다운로드 비밀번호 설정'}</Typography>
                <InfoTooltip content={EXCEL_DOWNLOAD_TOOLTIP_MSG.description} />
              </Box>
              <RadioGroup
                name='excel-download-config-group'
                value={excelDownloadConfig}
                onChange={e => setExcelDownloadConfig(e.target.value)}
                sx={{ display: 'block' }}
              >
                <Grid container columnSpacing={'24px'}>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='true'
                      label='사용함'
                      caption='엑셀 파일 다운로드 시 계정 비밀번호 입력을 통해 다운로드 할 수 있도록 제한하여 보안을 강화'
                      control={<Radio />}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', flexDirection: 'column' }}>
                    <RadioBox
                      value='false'
                      label='사용 안함'
                      caption='엑셀 파일 다운로드 시 누구나 다운로드 가능한 상태이므로 민감 정보 유출 주의 필요'
                      control={<Radio />}
                    />
                  </Grid>
                </Grid>
              </RadioGroup>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={handleSaved}>
                저장
              </Button>
            </Box>
          </BaseCardContent>
        </BaseCard>
      </Grid>
    </Grid>
  )
}
