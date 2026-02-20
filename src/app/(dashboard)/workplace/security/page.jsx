'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { useSelector } from 'react-redux'
// react-hook-form is not required in this component; removed accidental import

import { Box } from '@mui/material'
import TextField from '@mui/material/TextField'
import IconButton from '@mui/material/IconButton'
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'
import { Radio, RadioGroup } from '@mui/material'
import Button from '@mui/material/Button'
import FormControlLabel from '@mui/material/FormControlLabel'

import { BaseCard, BaseCardContent } from '@/@brand/components'
import TitleHeader from '@components/navigation/TitleHeader/TitleHeader'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import RadioBox from '@/components/forms/RadioBox/RadioBox'
import { SelectTwc } from '@/components/forms/SelectTwc'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'

import workplaceApi from '@/api/workplaceApi'
// api and dispatch are not used here; workplaceId should come from Redux store
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import QrInitMemberDialog from './_components/QrInitMemberDialog'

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
  const [twoStepLoginVerification, setTwoStepLoginVerification] = useState('false')
  const [operationType, setOperationType] = useState('email')
  const [connecttionIpConfig, setConnecttionIpConfig] = useState('false')
  const [personalMaskingConfig, setPersonalMaskingConfig] = useState('false')
  const [excelDownloadConfig, setExcelDownloadConfig] = useState('false')
  // 접속 IP 목록 (각 항목: { ip: string, label: string })
  const [ipList, setIpList] = useState([{ ip: '', label: '' }])
  const [pendingConnectValue, setPendingConnectValue] = useState(null)
  const confirmIpDisableAlert = useAlert({
    title: '접속 IP 초기화 확인',
    message: '접속허용으로 등록된 IP가 초기화 됩니다. 계속하시겠습니까?'
  })

  const workplaceIdFromStore = useSelector(state => state.workplace?.userDetails?.workPlaceId)

  const [initialWorkplaceId, setInitialWorkplaceId] = useState(null)

  // ============================================
  // Handler 함수들
  // ============================================
  const handleTimeChange = data => {
    if (data?.applyTimeHour) {
      setApplyTimeHour(data.applyTimeHour)
    }
  }

  const handleSaved = () => {
    // generic save handler placeholder (keeps previous behavior)
    console.log('저장')
  }

  // Save handler for 로그인 2단계 인증 section
  const handleSaveTwoStep = async () => {
    const workplaceId = initialWorkplaceId || workplaceIdFromStore
    if (!workplaceId) {
      console.log('workplaceId not found; cannot save two-step auth')
      return
    }

    // Build payload according to selected options
    let otpType = 'NOT_USE'
    if (twoStepLoginVerification === 'false') {
      otpType = 'NOT_USE'
    } else if (twoStepLoginVerification === 'true') {
      if (operationType === 'email') otpType = 'EMAIL'
      else if (operationType === 'otp') otpType = 'AUTHY'
      else otpType = 'AUTHY'
    }

    const payload = {
      expireTime: null,
      otpType,
      usesPrivacyMasking: null,
      usesExcelPassword: null
    }

    try {
      await workplaceApi.securityManagement().patchWorkplaceSecurityOption({ workplaceId, sendData: payload })
      showAlert?.({ title: '저장 완료', message: '로그인 2단계 인증 설정이 저장되었습니다.' })
    } catch (err) {
      console.log('Failed to save two-step auth', err)
      showAlert?.({ title: '저장 실패', message: '로그인 2단계 인증 저장 중 오류가 발생했습니다.' })
    }
  }

  const handleOpenQrInitDialog = () => {
    setOpenQrDialog(true)
  }

  const [openQrDialog, setOpenQrDialog] = useState(false)

  // 자동 로그아웃 저장 핸들러 (expireTime만 payload로 전달, 나머지는 null)
  // Alert 훅 (save handler에서 사용하므로 위로 이동)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

  const handleSaveAutoLogout = useCallback(async () => {
    const workplaceId = initialWorkplaceId || workplaceIdFromStore
    if (!workplaceId) {
      return
    }

    const expireTimeNum = Number(applyTimeHour)
    const payload = {
      expireTime: Number.isFinite(expireTimeNum) ? expireTimeNum : null,
      otpType: null,
      usesPrivacyMasking: null,
      usesExcelPassword: null
    }

    try {
      await workplaceApi.securityManagement().patchWorkplaceSecurityOption({ workplaceId, sendData: payload })
      showAlert?.({ title: '저장 완료', message: '보안 설정 변경 내용이 저장되었습니다.' })
    } catch (err) {
      console.log('Failed to save auto logout', err)
      // showAlert?.({ title: '저장 실패', message: '보안 설정 저장 중 오류가 발생했습니다.' })
    }
  }, [applyTimeHour, workplaceIdFromStore, initialWorkplaceId, showAlert])

  // Save handler for 접속 IP 설정
  const handleSaveWhiteIp = async () => {
    const workplaceId = initialWorkplaceId || workplaceIdFromStore
    if (!workplaceId) {
      return
    }

    // Build payload according to current ipList and use setting
    const useWhiteIp = connecttionIpConfig === 'true'
    const createWhiteIps = (ipList || [])
      .filter(it => (it.ip || '').trim() !== '')
      .map(it => ({ ipAddress: it.ip, contents: it.label ?? '' }))

    const payload = {
      createWhiteIps: useWhiteIp ? createWhiteIps : [],
      modifyWhiteIps: [],
      removeWhiteIpIds: [],
      useWhiteIp
    }

    try {
      await workplaceApi.securityManagement().patchWorkplaceWhiteIpOption({ workplaceId, sendData: payload })
      showAlert?.({ title: '저장 완료', message: '접속 IP 설정이 저장되었습니다.' })
    } catch (err) {
      console.log('Failed to save white IPs', err)
      showAlert?.({ title: '저장 실패', message: '접속 IP 설정 저장 중 오류가 발생했습니다.' })
    }
  }

  // Save handler for 개인정보 마스킹 설정
  const handleSaveMasking = async () => {
    const workplaceId = initialWorkplaceId || workplaceIdFromStore
    if (!workplaceId) {
      return
    }

    const useMasking = personalMaskingConfig === 'true'
    const payload = {
      expireTime: null,
      otpType: null,
      usesPrivacyMasking: useMasking,
      usesExcelPassword: null
    }

    try {
      await workplaceApi.securityManagement().patchWorkplaceSecurityOption({ workplaceId, sendData: payload })
      showAlert?.({ title: '저장 완료', message: '개인정보 마스킹 설정이 저장되었습니다.' })
    } catch (err) {
      console.log('Failed to save privacy masking option', err)
      showAlert?.({ title: '저장 실패', message: '개인정보 마스킹 설정 저장 중 오류가 발생했습니다.' })
    }
  }

  // Save handler for 엑셀 파일 다운로드 비밀번호 설정
  const handleSaveExcelPassword = async () => {
    const workplaceId = initialWorkplaceId || workplaceIdFromStore
    if (!workplaceId) {
      return
    }

    const useExcel = excelDownloadConfig === 'true'
    const payload = {
      expireTime: null,
      otpType: null,
      usesPrivacyMasking: null,
      usesExcelPassword: useExcel
    }

    try {
      await workplaceApi.securityManagement().patchWorkplaceSecurityOption({ workplaceId, sendData: payload })
      showAlert?.({ title: '저장 완료', message: '엑셀 파일 다운로드 비밀번호 설정이 저장되었습니다.' })
    } catch (err) {
      console.log('Failed to save excel password option', err)
      showAlert?.({ title: '저장 실패', message: '엑셀 파일 다운로드 비밀번호 설정 저장 중 오류가 발생했습니다.' })
    }
  }

  useEffect(() => {
    if (workplaceIdFromStore && !initialWorkplaceId) {
      setInitialWorkplaceId(workplaceIdFromStore)
    }
  }, [workplaceIdFromStore, initialWorkplaceId])

  useEffect(() => {
    if (initialWorkplaceId) return
    if (typeof window === 'undefined') return
    // Check several localStorage keys and the agent-authority blob
    const fallbackSimple =
      localStorage.getItem('workPlaceId') || localStorage.getItem('workplaceId') || window?.WORKPLACE_ID || null
    if (fallbackSimple) {
      setInitialWorkplaceId(fallbackSimple)
      return
    }

    const agentAuthRaw = localStorage.getItem('agent-authority')
    if (agentAuthRaw) {
      try {
        const agentAuth = JSON.parse(agentAuthRaw)
        const agentId = agentAuth?.workplace?.id ?? agentAuth?.workPlaceId ?? agentAuth?.workplaceId ?? null
        if (agentId) {
          setInitialWorkplaceId(String(agentId))
          return
        }
      } catch (e) {
        // ignore parse errors
      }
    }
  }, [initialWorkplaceId])

  // ============================================
  // API 로딩 및 응답 매핑
  // ============================================

  useEffect(() => {
    const loadSecurityOptions = async workplaceId => {
      try {
        const res = await workplaceApi.securityManagement().getWorkplaceSecurityOption({ workplaceId })
        const data = res?.data || res

        const info = data?.workPlacesInfoDTO
        if (!info) return

        if (typeof info.expireTime === 'number') {
          setApplyTimeHour(String(info.expireTime))
        }

        if (info.otpType?.code === 'NOT_USE') {
          setTwoStepLoginVerification('false')
        } else {
          setTwoStepLoginVerification('true')
        }

        // useWhiteIp false => connecttionIpConfig 'false'
        const ipConfigVal = info.useWhiteIp === false ? 'false' : 'true'
        setConnecttionIpConfig(ipConfigVal)
        if (ipConfigVal === 'false') {
          setIpList([])
        } else {
          setIpList(prev => (prev && prev.length > 0 ? prev : [{ ip: '', label: '' }]))
        }

        setPersonalMaskingConfig(info.usesPrivacyMasking === false ? 'false' : 'true')

        setExcelDownloadConfig(info.usesExcelPassword === false ? 'false' : 'true')
      } catch (err) {
        // 로드 실패 시 콘솔에 출력
        console.log('Failed to load workplace security option', err)
      }
    }

    const fetchAndLoad = async () => {
      const idToUse = initialWorkplaceId || workplaceIdFromStore
      if (idToUse) {
        loadSecurityOptions(idToUse)
        return
      }

      const fallback =
        typeof window !== 'undefined' &&
        (localStorage.getItem('workPlaceId') || localStorage.getItem('workplaceId') || window?.WORKPLACE_ID)
      if (fallback) {
        setInitialWorkplaceId(fallback)
        loadSecurityOptions(fallback)
        return
      }

      const agentAuthRaw = typeof window !== 'undefined' && localStorage.getItem('agent-authority')
      if (agentAuthRaw) {
        try {
          const agentAuth = JSON.parse(agentAuthRaw)
          const agentId = agentAuth?.workplace?.id ?? agentAuth?.workPlaceId ?? agentAuth?.workplaceId ?? null
          if (agentId) {
            setInitialWorkplaceId(String(agentId))
            loadSecurityOptions(String(agentId))
            return
          }
        } catch (e) {
          // ignore
        }
      }
    }

    fetchAndLoad()
  }, [workplaceIdFromStore, initialWorkplaceId])
  // ============================================
  // 화면에 표시할 UI 영역
  // ============================================
  return (
    <>
      <Grid container rowSpacing={6}>
        <Grid size={12}>
          <TitleHeader title='보안 관리' subtitle='워크플레이스에 가입된 계정의 정보 및 상태를 관리 할 수 있습니다.' />
        </Grid>
        {/* 안내 문구 제거: 로드중 표시를 UI에서 없앴습니다. */}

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
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSaveAutoLogout}
                  disabled={!(initialWorkplaceId || workplaceIdFromStore)}
                >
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

                {/* 로그인 2단계 인증 선택 시에만 표시 */}
                {twoStepLoginVerification === 'true' && (
                  <Grid container direction='column' sx={{ marginTop: '16px', gap: 4 }}>
                    <StyledRadioBox focus={true} padding='16px'>
                      <RadioGroup
                        name='operation-type-group'
                        value={operationType}
                        onChange={e => setOperationType(e.target.value)}
                        sx={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 2 }}
                      >
                        <Box
                          sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}
                        >
                          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FormControlLabel
                              sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0 }}
                              value='email'
                              control={<Radio />}
                              label={
                                <Typography variant='body1Medium' color='text.primary'>
                                  이메일 인증
                                </Typography>
                              }
                            />
                            <InfoTooltip
                              content={
                                '설정 시간 이상 서비스 동작이 없는 경우 자동 로그아웃 되며, 저장하지 않은 데이터는 삭제됩니다.'
                              }
                            />
                          </Box>
                        </Box>
                        <Box
                          sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, width: '100%' }}
                        >
                          <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                            <FormControlLabel
                              sx={{ gap: '10px', whiteSpace: 'nowrap', margin: 0, marginBottom: '3px' }}
                              value='otp'
                              control={<Radio />}
                              label={
                                <Typography variant='body1Medium' color='text.primary'>
                                  OTP 인증
                                </Typography>
                              }
                            />
                            <InfoTooltip
                              content={
                                'OTP 설정 후 Twilio Authy 앱을 설치하여 모바일 기기로 일회용 인증번호를 받아 유효시간 내에 입력해야 정상 로그인됩니다.'
                              }
                            />
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'row',
                              justifyContent: 'flex-end',
                              alignItems: 'center',
                              flex: 1,
                              gap: 1
                            }}
                          >
                            <Typography variant='body1Medium'>QR 초기화</Typography>
                            <InfoTooltip
                              content={
                                '모바일 기기 변경 또는 분실 시 QR코드를 다시 등록해야 합니다. 초기화 후 로그인 시 QR코드를 다시 스캔하여 진행합니다.'
                              }
                            />
                            <Button
                              variant='contained'
                              color='primary'
                              onClick={handleOpenQrInitDialog}
                              disabled={operationType !== 'otp'}
                              sx={{ ml: 2 }}
                            >
                              초기화 멤버 설정
                            </Button>
                          </Box>
                        </Box>
                      </RadioGroup>
                    </StyledRadioBox>
                  </Grid>
                )}
              </Grid>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSaveTwoStep}
                  disabled={!(initialWorkplaceId || workplaceIdFromStore)}
                >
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
                  onChange={e => {
                    const newVal = e.target.value
                    const hasAdded =
                      ipList.length > 1 ||
                      ipList.some(it => (it.ip || '').trim() !== '' || (it.label || '').trim() !== '')
                    if (connecttionIpConfig === 'true' && newVal === 'false' && hasAdded) {
                      // show confirm dialog and defer change
                      setPendingConnectValue(newVal)
                      confirmIpDisableAlert.showAlert()
                    } else {
                      setConnecttionIpConfig(newVal)
                      // if disabling, clear the ipList immediately
                      if (newVal === 'false') setIpList([])
                      // if enabling and there are no rows, create an empty row so inputs are visible
                      if (newVal === 'true' && (!ipList || ipList.length === 0)) {
                        setIpList([{ ip: '', label: '' }])
                      }
                    }
                  }}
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

                {/* connecttionIpConfig가 true일 때만 IP 리스트를 보여줍니다. */}
                {connecttionIpConfig === 'true' && (
                  <Box sx={{ border: '1px solid', borderColor: 'error.light', borderRadius: 1, p: 2, mt: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                      <Typography variant='h6' sx={{ fontWeight: 600 }}>
                        접속 IP
                      </Typography>
                      <InfoTooltip content={'등록된 IP만 접속 허용'} />
                    </Box>

                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      {ipList.map((item, idx) => (
                        <Box key={idx} sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                          <TextField
                            placeholder='예: 123.123.123.*'
                            size='small'
                            sx={{ width: '200px' }}
                            value={item.ip}
                            onChange={e => {
                              const next = [...ipList]
                              next[idx] = { ...next[idx], ip: e.target.value }
                              setIpList(next)
                            }}
                            inputProps={{ 'aria-label': `ip-field-${idx}` }}
                          />

                          <TextField
                            placeholder='설명 (예: 공용 IP, 상담사 홍길동 IP)'
                            size='small'
                            fullWidth
                            value={item.label}
                            onChange={e => {
                              const next = [...ipList]
                              next[idx] = { ...next[idx], label: e.target.value }
                              setIpList(next)
                            }}
                            inputProps={{ 'aria-label': `ip-label-${idx}` }}
                          />

                          {ipList.length > 1 && (
                            <IconButton
                              aria-label={`delete-ip-${idx}`}
                              color='default'
                              onClick={() => setIpList(prev => prev.filter((_, i) => i !== idx))}
                            >
                              <i className='tabler-trash text-[18px]' />
                            </IconButton>
                          )}
                        </Box>
                      ))}

                      <Box>
                        <Button
                          variant='outlined'
                          color='primary'
                          onClick={() => setIpList(prev => [...prev, { ip: '', label: '' }])}
                          sx={{ textTransform: 'none', backgroundColor: '#E9263029' }}
                        >
                          접속 IP 추가
                        </Button>
                      </Box>
                    </Box>
                  </Box>
                )}
                {/* 로그인 2단계 인증 선택 시에만 표시: 해당 섹션은 현재 구현에서 필요하지 않으므로 비워둡니다. */}
              </Grid>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
                {/**
                 * 저장 버튼 활성화 로직:
                 * - workplaceId가 존재해야 함
                 * - connecttionIpConfig가 'false'인 경우(사용안함)엔 저장 활성
                 * - connecttionIpConfig가 'true'인 경우(사용함)엔 ipList에 실제 ip가 하나 이상 있어야 활성
                 */}
                {(() => {
                  const hasWorkplace = Boolean(initialWorkplaceId || workplaceIdFromStore)
                  const hasIpEntry = Array.isArray(ipList) && ipList.some(it => (it?.ip || '').trim() !== '')
                  const canSaveWhiteIp = hasWorkplace && (connecttionIpConfig === 'false' || hasIpEntry)
                  return (
                    <Button variant='contained' color='primary' onClick={handleSaveWhiteIp} disabled={!canSaveWhiteIp}>
                      저장
                    </Button>
                  )
                })()}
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
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSaveMasking}
                  disabled={!(initialWorkplaceId || workplaceIdFromStore)}
                >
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
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleSaveExcelPassword}
                  disabled={!(initialWorkplaceId || workplaceIdFromStore)}
                >
                  저장
                </Button>
              </Box>
            </BaseCardContent>
          </BaseCard>
        </Grid>
      </Grid>
      <AlertTwc
        isOpen={alertOpen}
        title={alertMessage?.title}
        message={alertMessage?.message}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={closeAlert}
      />

      {/* 접속 IP 사용 해제 확인 다이얼로그 */}
      <AlertTwc
        isOpen={confirmIpDisableAlert.alertOpen}
        title={confirmIpDisableAlert.alertMessage?.title}
        message={confirmIpDisableAlert.alertMessage?.message}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={buttonName => {
          // 'ok'이면 pending value 적용, 'cancel'이면 아무 작업 안함
          if (buttonName === 'ok' && pendingConnectValue !== null) {
            setConnecttionIpConfig(pendingConnectValue)
            // if the applied value is disabling IP allow-list, clear entries
            if (pendingConnectValue === 'false') setIpList([])
          }
          setPendingConnectValue(null)
          confirmIpDisableAlert.closeAlert()
        }}
      />
      <QrInitMemberDialog
        open={openQrDialog}
        onClose={() => setOpenQrDialog(false)}
        workplaceId={initialWorkplaceId || workplaceIdFromStore}
        onSuccess={({ accountId, account }) => {
          showAlert?.({ title: '초기화 완료', message: '선택된 멤버의 QR 초기화가 완료되었습니다.' })
        }}
      />
    </>
  )
}
