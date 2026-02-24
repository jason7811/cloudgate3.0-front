'use client'

// React Imports
import React, { useState, useMemo, useRef, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

// MUI Imports
import { useTheme } from '@mui/material/styles'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import InputAdornment from '@mui/material/InputAdornment'

// Core Components Imports
import { getChannelData } from '@/app/(dashboard)/brand/channel/_components/mockData'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import { CONTENT_WIDTH, FULL_WIDTH } from '@/@brand/config/sizeConfig'
import InfoBox from '@/@brand/components/InfoBox'
import CustomTextField from '@/@core/components/mui/TextField'

// API
import api from '@/api/brandApi'

// Custom Components Imports
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'
import TabBox from '@/components/navigation/TabBox/TabBox'

// local imports
import { CHAT_MESSAGE_CONFIG, KAKAO_MESSAGE_CONFIG, KAKAO_COUNSEL_LINK_STATUS } from '../shared/const'
import CounselStatusView from './CounselStatusView'

const AUTO_MESSAGE_TAB_LIST = [
  {
    value: 'chat message',
    label: '톡 상담 자동 메시지'
  },
  { value: 'kakao message', label: '카카오톡 상담톡 자동 메시지' }
]

const MessageInput = ({
  name,
  required = false,
  placeholder,
  maxLength = 200,
  value = '',
  onChange,
  tooltipContent
}) => {
  const currentLength = (value || '').length

  const handleChange = e => {
    const newValue = e.target.value

    console.log('자동 메시지 - newValue e.target :', e.target)

    // 최대 길이 제한
    if (maxLength && newValue.length <= maxLength) {
      onChange?.(e)
    } else if (!maxLength) {
      onChange?.(e)
    }
  }

  return (
    <Grid size={12}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Typography variant='h6'>
          {name}
          {required && (
            <Typography component='span' color='error.main' ml={0.5}>
              *
            </Typography>
          )}
        </Typography>
        <InfoTooltip content={tooltipContent} />
      </Box>
      <Box sx={{ position: 'relative', width: '100%', pb: '40px' }}>
        <CustomTextField
          value={value}
          onChange={handleChange}
          fullWidth
          multiline
          minRows={4}
          maxRows={4}
          placeholder={placeholder}
          sx={{
            '& .MuiInputBase-root': {
              overflow: 'auto',
              '& textarea': {
                overflow: 'auto !important'
              }
            }
          }}
        />

        {maxLength && (
          <Box sx={{ position: 'absolute', left: 2, bottom: 18 }}>
            <TextCountLabel
              value={currentLength}
              limit={maxLength}
              sx={{ justifyContent: 'flex-start', mt: 0 }}
              typoType='caption'
            />
          </Box>
        )}
      </Box>
    </Grid>
  )
}

function AutoMessage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const theme = useTheme()
  const brandId = searchParams.get('brandId') || 'daegu' // 기본값 설정
  const [activeTab, setActiveTab] = useState('chat message')
  const [messageValues, setMessageValues] = useState({})
  const [savingIndex, setSavingIndex] = useState(null)
  const [kakaoMessageName, setKakaoMessageName] = useState('')
  const counselStatusViewRef = useRef(null)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [isEditingAfterReject, setIsEditingAfterReject] = useState(false)
  const [kakaoChannelInfo, setKakaoChannelInfo] = useState(null)
  const [kakaoSenderKey, setKakaoSenderKey] = useState(null)
  const [kakaoAutoMessages, setKakaoAutoMessages] = useState([])

  // ============================================
  // 카카오톡 상담톡 연동 상태 확인
  // !TODO: 실제 서버에서 내려주는 카카오톡 상담톡 연동 상태값 받아온 뒤, 승인 상태에 따른 버튼 표시 처리 필요
  // ============================================
  const channelData = getChannelData(brandId)
  const kakaoCounselChannel = channelData.find(channel => channel.channelType === 'kakao_talk')

  // 연동 상태값 받아와서 저장
  const isKakaoCounselLinked = kakaoCounselChannel?.isLinked || false // true, false
  const channelStatus = kakaoCounselChannel?.status // 'pending', 'rejected'

  // 연동 상태 체크
  // 우선순위: 실제 API에서 받은 kakaoChannelInfo가 있으면 그 값을 사용해서 상태를 판별합니다.
  // - 연동 완료: channelStatusType.code === 'APPROVAL' && channelStatus.code === 'ENABLE' -> LINKED
  // - 승인 요청 중: WAITING_APPROVAL -> PENDING
  // - 반려: REJECT / REJECTED -> REJECTED
  // - 취소: CANCEL -> CANCEL
  // 없으면 기존(모의) 데이터(isLinked/status)를 사용합니다.
  const linkStatus = useMemo(() => {
    // 1) 실제 서버 응답 우선 사용
    if (kakaoChannelInfo) {
      const typeCode = kakaoChannelInfo?.channelStatusType?.code
        ? String(kakaoChannelInfo.channelStatusType.code).toUpperCase()
        : null
      const statusCode = kakaoChannelInfo?.channelStatus?.code
        ? String(kakaoChannelInfo.channelStatus.code).toUpperCase()
        : null

      // linked: both APPROVAL and ENABLE
      if (typeCode === 'APPROVAL' && statusCode === 'ENABLE') {
        return KAKAO_COUNSEL_LINK_STATUS.LINKED
      }

      // pending
      if (typeCode === 'WAITING_APPROVAL' || statusCode === 'WAITING_APPROVAL') {
        return KAKAO_COUNSEL_LINK_STATUS.PENDING
      }

      // rejected
      if (typeCode === 'REJECT' || typeCode === 'REJECTED' || statusCode === 'REJECT' || statusCode === 'REJECTED') {
        return KAKAO_COUNSEL_LINK_STATUS.REJECTED
      }

      // cancel
      if (typeCode === 'CANCEL' || statusCode === 'CANCEL') {
        return KAKAO_COUNSEL_LINK_STATUS.CANCEL
      }

      // 기타: 연동 필요
      return KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK
    }

    // 2) fallback: 기존 모의 데이터 사용
    if (isKakaoCounselLinked) {
      return KAKAO_COUNSEL_LINK_STATUS.LINKED // 연동 완료
    }

    if (channelStatus === 'pending') {
      return KAKAO_COUNSEL_LINK_STATUS.PENDING // 승인 요청 중
    }

    if (channelStatus === 'rejected') {
      return KAKAO_COUNSEL_LINK_STATUS.REJECTED // 반려
    }

    return KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK // 연동 필요
  }, [kakaoChannelInfo, isKakaoCounselLinked, channelStatus])

  // 카카오톡 상담톡 자동 메시지 데이터
  // 발신 프로필: 우선 API에서 받은 kakaoChannelInfo.dataJson을 사용하고, 없으면 mock에서 폴백
  const senderProfile = kakaoChannelInfo?.dataJson?.plusFriendId
    ? `${kakaoChannelInfo.dataJson.plusFriendId} (${kakaoChannelInfo.dataJson.senderKey || kakaoSenderKey || ''})`
    : kakaoCounselChannel?.kakaoCounselChannelId && kakaoCounselChannel?.kakaoCounselChannelProfileKey
      ? `${kakaoCounselChannel.kakaoCounselChannelId}(${kakaoCounselChannel.kakaoCounselChannelProfileKey})`
      : ''

  // 등록일 포맷팅 (yyyy-mm-dd hh:mm:ss)
  const formatDate = dateString => {
    if (!dateString) return ''
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    const seconds = String(date.getSeconds()).padStart(2, '0')

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`
  }

  // 등록일 (linkedDate 또는 현재 시간)
  const registrationDate = kakaoCounselChannel?.linkedDate
    ? formatDate(kakaoCounselChannel.linkedDate)
    : formatDate(new Date().toISOString())

  // 승인 상태 결정
  // 우선 getKakaoAutoMessage 응답의 systemMessageStatus.code 값을 사용하여 상태 판단
  // - 'WAITING' => 승인 요청 전 ('pending')
  // - 'REQUEST' => 검수 요청 ('reviewing')
  // 그 외에는 linkStatus 기반으로 판단
  const approvalStatus = useMemo(() => {
    // try to read systemMessageStatus.code from the getKakaoAutoMessage response (kakaoAutoMessages could be object)
    let sysCode = ''
    if (kakaoAutoMessages && !Array.isArray(kakaoAutoMessages)) {
      sysCode = kakaoAutoMessages.systemMessageStatus?.code || kakaoAutoMessages.inspectStatus || ''
    }
    sysCode = sysCode.toString().toUpperCase()

    if (sysCode) {
      if (sysCode === 'WAITING') return 'pending'
      if (sysCode === 'REQUEST') return 'reviewing'
      if (sysCode === 'APPROVED' || sysCode === 'SUCCESS') return 'approved'
      if (sysCode === 'REJECT' || sysCode === 'REJECTED') return 'rejected'
    }

    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.LINKED) return 'approved'
    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.REJECTED) return 'rejected'
    if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.PENDING) return 'pending'

    return 'pending'
  }, [kakaoAutoMessages, kakaoChannelInfo, linkStatus])

  // kakaoChannelInfo가 로드되면 메시지명(kakaoMessageName)을 dataJson.plusFriendName으로 채웁니다.
  useEffect(() => {
    if (kakaoChannelInfo && (!kakaoMessageName || kakaoMessageName.trim() === '')) {
      const name = kakaoChannelInfo.dataJson?.plusFriendName || ''
      setKakaoMessageName(name)
    }
  }, [kakaoChannelInfo])

  // 승인 상태 텍스트 및 색상
  const getApprovalStatusText = () => {
    switch (approvalStatus) {
      case 'pending':
        return '승인 요청 전'
      case 'reviewing':
        return '검수 요청'
      case 'approved':
        return '승인 완료'
      case 'rejected':
        return '반려'
      default:
        return '승인 요청 전'
    }
  }

  const getApprovalStatusColor = () => {
    switch (approvalStatus) {
      case 'rejected':
        return theme.palette.error.main
      case 'approved':
        return theme.palette.success.main
      case 'reviewing':
        return theme.palette.warning?.main || theme.palette.text.primary
      default:
        return theme.palette.text.primary
    }
  }

  const handleTabChange = event => {
    if (event.callbackType === 'tab') {
      setActiveTab(event.data)
    }
  }

  const handleMessageChange = (index, e) => {
    setMessageValues(prev => ({
      ...prev,
      [index]: e.target.value
    }))
  }

  // 필수 필드 검증
  const isSaveDisabled = useMemo(() => {
    if (activeTab !== 'chat message') return false

    return CHAT_MESSAGE_CONFIG.inputs.some((input, index) => {
      if (input.required) {
        const value = messageValues[index] || ''

        return value.trim() === ''
      }

      return false
    })
  }, [activeTab, messageValues])

  const handleSave = () => {
    // 저장 로직
    console.log('저장:', messageValues)
  }

  const AUTO_MESSAGE_TYPES = [
    'GREETING_MESSAGE',
    'CONNECTION_MESSAGE',
    'WAITING_MESSAGE',
    'OVERTIME_MESSAGE',
    'END_MESSAGE'
  ]

  const handleFieldSave = async index => {
    const contents = (messageValues[index] || '').trim()
    if (!contents) {
      showAlert({ title: '', message: '메시지를 입력하세요.' })
      return
    }

    const autoMessageType = AUTO_MESSAGE_TYPES[index]
    if (!autoMessageType) return

    setSavingIndex(index)
    try {
      const payload = { channel: 'KAKAO_TALK', autoMessageType, contents }

      await api.chatConsultManageApi().addAutoMessage({ brandId, sendData: payload })
      showAlert({ title: '', message: '저장되었습니다.' })
      // 최신값으로 다시 로드
      const res = await api.chatConsultManageApi().getAutoMessage({ sendData: { brandId } })
      const list = (res && res.data && res.data.data) || (res && res.data) || []
      const newValues = {}
      if (Array.isArray(list)) {
        list.forEach(item => {
          const idx = AUTO_MESSAGE_TYPES.indexOf(item.autoMessageType)
          if (idx !== -1) newValues[idx] = item.contents || ''
        })
      }

      setMessageValues(prev => ({ ...prev, ...newValues }))
    } catch (err) {
      console.log('Failed to save auto message', err)
      // showAlert({ title: '', message: '저장 중 오류가 발생했습니다.' })
    } finally {
      setSavingIndex(null)
    }
  }

  // 초기 로드: API에서 자동메시지 목록을 받아 각 입력 필드에 매핑해서 채웁니다.
  useEffect(() => {
    if (!brandId) return

    const mapping = {
      GREETING_MESSAGE: 0, // 상담 인사말
      CONNECTION_MESSAGE: 1, // 상담 연결 메시지
      WAITING_MESSAGE: 2, // 상담 대기 메시지
      OVERTIME_MESSAGE: 3, // 근무 시간 외 안내 메시지
      END_MESSAGE: 4 // 상담 종료 메시지
    }

    api
      .chatConsultManageApi()
      .getAutoMessage({ sendData: { brandId } })
      .then(res => {
        const list = (res && res.data && res.data.data) || (res && res.data) || []

        const initialValues = {}
        if (Array.isArray(list)) {
          list.forEach(item => {
            const idx = mapping[item.autoMessageType]
            if (idx !== undefined) {
              initialValues[idx] = item.contents || ''
            }
          })
        }

        // 채워진 값으로 상태 초기화 (기존 값과 병합)
        setMessageValues(prev => ({ ...initialValues, ...prev }))
      })
      .catch(err => {
        console.log('getAutoMessage failed', err)
      })
  }, [brandId])

  // 카카오 탭 선택 시 연동 정보와 발신자키로 카카오 자동메시지 조회
  useEffect(() => {
    if (activeTab !== 'kakao message' || !brandId) return

    // reset
    setKakaoChannelInfo(null)
    setKakaoSenderKey(null)
    setKakaoAutoMessages([])

    api
      .chatConsultManageApi()
      .getKakaoChannelInfo({ sendData: { brandId, channelNames: 'KAKAO_TALK' } })
      .then(res => {
        const data = (res && res.data && res.data.data) || (res && res.data) || res
        const info = Array.isArray(data) ? data[0] : data
        if (!info) return
        setKakaoChannelInfo(info)

        // senderKey: try dataJson.senderKey or parse data string
        const senderKey =
          info?.dataJson?.senderKey ||
          (() => {
            try {
              if (info.data) {
                return JSON.parse(info.data).senderKey
              }
            } catch (e) {
              return null
            }
          })()

        if (senderKey) {
          setKakaoSenderKey(senderKey)
          return api.chatConsultManageApi().getKakaoAutoMessage({ sendData: { senderKey } })
        }
      })
      .then(res2 => {
        if (!res2) return
        const list = (res2 && res2.data && res2.data.data) || (res2 && res2.data) || res2
        // store raw response: could be array of messages or an object with messages + metadata
        setKakaoAutoMessages(list)
      })
      .catch(err => {
        console.log('Failed to load kakao channel or auto messages', err)
      })
  }, [activeTab, brandId])

  // reset edit-after-reject flag when messages or tab changes
  useEffect(() => {
    setIsEditingAfterReject(false)
  }, [activeTab, kakaoAutoMessages])

  // 카카오 자동메시지(또는 기본값) -> CounselStatusView에 전달할 초기 데이터 생성
  const initialCounselData = useMemo(() => {
    // nav value mapping for system message codes
    const codeToNav = {
      ST: 'start',
      S1: 'unavailable',
      S2: 'absent',
      S3: 'no-response',
      S4: 'waiting',
      ED: 'end',
      ER: 'response-error'
    }

    // build default messages/buttons from vue2-style kakaoTalkSystemMsgData
    const defaultSystemMessages = {
      ST: {
        content: KAKAO_MESSAGE_CONFIG.defaultStartMessage,
        defaultMsg: KAKAO_MESSAGE_CONFIG.defaultStartMessage
      },
      S1: {
        content: '상담원 연결이 지연되고 있습니다.\n잠시 후 다시 이용해 주세요. (훌쩍)',
        defaultMsg: '상담원 연결이 지연되고 있습니다.\n잠시 후 다시 이용해 주세요. (훌쩍)'
      },
      S2: {
        content: '지금은 상담 가능 시간이 아닙니다. (깜짝)',
        defaultMsg: '지금은 상담 가능 시간이 아닙니다. (깜짝)'
      },
      S3: {
        content: '일정 시간 동안 고객님의 응답이 없어 채팅을 종료합니다. (우와)',
        defaultMsg: '일정 시간 동안 고객님의 응답이 없어 채팅을 종료합니다. (우와)'
      },
      S4: {
        content: '상담원 연결 대기 중입니다.\n잠시만 기다려 주세요. (제발)',
        defaultMsg: '상담원 연결 대기 중입니다.\n잠시만 기다려 주세요. (제발)'
      },
      ED: {
        content: '고객의 요청에 의해 채팅이 종료되었습니다.\n다시 대화를 시작하려면 메시지를 입력해주세요. (쑥스)',
        defaultMsg: '고객의 요청에 의해 채팅이 종료되었습니다.\n다시 대화를 시작하려면 메시지를 입력해주세요. (쑥스)'
      },
      ER: {
        content:
          '현재 연결이 원활하지 않습니다.\n보내신 메시지는 상담원에게 전달되지 않았으니 잠시 후 다시 채팅을 요청해주세요. (헉)',
        defaultMsg:
          '현재 연결이 원활하지 않습니다.\n보내신 메시지는 상담원에게 전달되지 않았으니 잠시 후 다시 채팅을 요청해주세요. (헉)'
      }
    }

    const defaultMessages = {}
    const defaultButtons = {}
    // nav -> system code mapping
    const navToCode = {
      start: 'ST',
      unavailable: 'S1',
      absent: 'S2',
      'no-response': 'S3',
      waiting: 'S4',
      end: 'ED',
      'response-error': 'ER'
    }

    KAKAO_MESSAGE_CONFIG.statusMenuList.forEach(item => {
      const code = navToCode[item.value]
      defaultMessages[item.value] = code ? defaultSystemMessages[code].content : ''
      defaultButtons[item.value] = []
    })

    // Normalize API response: it may be an object with metadata or an array of message entries
    let apiMessages = []
    let apiMeta = null
    if (kakaoAutoMessages) {
      if (Array.isArray(kakaoAutoMessages)) {
        apiMessages = kakaoAutoMessages
      } else if (kakaoAutoMessages.messages && Array.isArray(kakaoAutoMessages.messages)) {
        apiMessages = kakaoAutoMessages.messages
        apiMeta = kakaoAutoMessages
      }
    }

    if (apiMessages.length > 0) {
      const msgs = { ...defaultMessages }
      const btns = { ...defaultButtons }

      apiMessages.forEach(item => {
        const systemCode = item?.systemMessageType?.code || item?.systemMessageType || item?.code
        const nav = codeToNav[systemCode]
        if (nav) {
          msgs[nav] = item.content || item.defaultMsg || msgs[nav] || ''
          btns[nav] = item.buttons || []
        }
      })

      const sysStatus = apiMeta?.systemMessageStatus
        ? { code: apiMeta.systemMessageStatus.code || '', desc: apiMeta.systemMessageStatus.desc || '' }
        : kakaoChannelInfo
          ? { code: kakaoChannelInfo.channelStatus?.code || '', desc: kakaoChannelInfo.channelStatusType?.desc || '' }
          : { code: '', desc: '' }

      const name = apiMeta?.name || kakaoChannelInfo?.dataJson?.plusFriendName || ''

      return {
        name,
        systemMessageStatus: sysStatus,
        messages: msgs,
        buttons: btns
      }
    }

    // no API data -> use defaults
    return {
      name: kakaoChannelInfo?.dataJson?.plusFriendName || '',
      systemMessageStatus: { code: '', desc: '' },
      messages: defaultMessages,
      buttons: defaultButtons
    }
  }, [kakaoAutoMessages, kakaoChannelInfo])

  // 현재 시스템 메시지 상태 코드(normalized)
  const systemMessageCode = useMemo(() => {
    let code = ''
    if (initialCounselData && initialCounselData.systemMessageStatus && initialCounselData.systemMessageStatus.code) {
      code = initialCounselData.systemMessageStatus.code
    } else if (kakaoAutoMessages && !Array.isArray(kakaoAutoMessages) && kakaoAutoMessages.systemMessageStatus) {
      code = kakaoAutoMessages.systemMessageStatus.code || kakaoAutoMessages.inspectStatus || ''
    }

    return String(code || '').toUpperCase()
  }, [initialCounselData, kakaoAutoMessages])

  // 카카오톡 상담톡 자동 메시지 검증 함수 (에러가 있으면 에러 팝업 띄우고 false 반환, 통과하면 true 반환)
  const validateKakaoMessage = () => {
    if (!counselStatusViewRef.current) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    const messages = counselStatusViewRef.current.getMessages()
    const buttons = counselStatusViewRef.current.getButtons()
    const startMessage = messages.start || ''

    // 버튼이 추가되었는지 확인
    const hasButtons = Object.keys(buttons).some(navValue => {
      const buttonList = buttons[navValue] || []

      return buttonList.length > 0
    })

    // 1. 위탁사명 미입력 체크 (#{위탁사명} 포함 여부)
    if (!startMessage.includes('#{위탁사명}')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 2. 위탁사 저장 안내 체크
    if (!startMessage.includes('위탁사 저장') && !startMessage.includes('저장')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 3. 종료 방법 안내 체크 (!종료 또는 !end 포함 여부)
    if (!startMessage.includes('!종료') && !startMessage.includes('!end')) {
      showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.VENDOR_NOT_ENTERED)

      return false
    }

    // 4. 버튼이 추가되었는데 입력 정보가 미입력인 경우 체크
    if (hasButtons) {
      const hasIncompleteButtons = Object.keys(buttons).some(navValue => {
        const buttonList = buttons[navValue] || []

        return buttonList.some(button => {
          // 버튼이 추가된 경우, 버튼 타입과 버튼명은 반드시 있어야 합니다.
          if (!button.buttonType || !button.buttonText) return true

          // 버튼 링크는 선택사항입니다. 링크가 입력되어 있다면 전송 시 포함되며,
          // 입력되지 않았다고 해서 유효성 오류로 처리하지 않습니다.
          return false
        })
      })

      if (hasIncompleteButtons) {
        showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.BUTTON_NOT_ENTERED)

        return false
      }
    }

    // 모든 검증 통과
    return true
  }

  // 신청하기 버튼 클릭 핸들러
  const handleKakaoApply = () => {
    // 먼저 검증 수행
    if (validateKakaoMessage()) {
      // 검증 통과 시 확인 다이얼로그 표시
      setConfirmDialogOpen(true)
    }

    // 검증 실패 시 validateKakaoMessage에서 이미 에러 팝업을 띄웠으므로 여기서는 아무것도 하지 않음
  }

  // 확인 다이얼로그에서 신청하기 클릭 시
  const handleConfirmApply = () => {
    setConfirmDialogOpen(false)

    // Build request payload from counselStatusView data and current inputs
    if (!counselStatusViewRef.current) return

    const senderKey = kakaoSenderKey || kakaoChannelInfo?.dataJson?.senderKey || ''
    const name = kakaoMessageName || ''

    const messagesData = counselStatusViewRef.current.getMessages() || {}
    const buttonsData = counselStatusViewRef.current.getButtons() || {}

    // mapping nav value -> messageType code
    const navToCode = {
      start: 'ST',
      unavailable: 'S1',
      absent: 'S2',
      'no-response': 'S3',
      waiting: 'S4',
      end: 'ED',
      'response-error': 'ER'
    }

    // helper: ensure URL is absolute (add https:// if protocol missing)
    const normalizeUrl = raw => {
      if (!raw && raw !== 0) return null
      const str = String(raw).trim()
      if (!str) return null
      // if already has http/https, return as-is
      if (/^https?:\/\//i.test(str)) return str
      // otherwise, prepend https://
      return `https://${str}`
    }

    const messages = (KAKAO_MESSAGE_CONFIG.statusMenuList || []).map((item, idx) => {
      const nav = item.value
      const content = messagesData[nav] || ''
      const btns = (buttonsData[nav] || []).map((btn, i) => {
        // map local button types to API linkType codes
        let linkType = ''
        switch (btn.buttonType) {
          case 'web-link':
            linkType = 'WL'
            break
          case 'app-link':
            linkType = 'AL'
            break
          case 'bot-keyword':
            linkType = 'BK'
            break
          case 'message':
            linkType = 'MD'
            break
          default:
            linkType = 'WL'
        }

        // Build button object and include all expected keys (use null when empty)
        // map API linkType codes to Korean descriptions (include AL: 앱링크)
        const descMap = {
          WL: '웹링크',
          AL: '앱링크',
          MD: '메시지전달',
          BK: '봇키워드'
        }

        // accept multiple possible input field names from the view layer
        const rawPc = btn.pcUrl || btn.linkPc || btn.linkPcUrl || btn.pc || null
        const rawMobile = btn.webMobileUrl || btn.mobileUrl || btn.linkMobile || btn.mobile || null
        const rawIos = btn.iosUrl || btn.ios || btn.linkIos || null
        const rawAndroid = btn.androidUrl || btn.android || btn.linkAndroid || null

        const buttonObj = {
          systemMessageButtonLinkType: { code: linkType, desc: descMap[linkType] || '' },
          linkType: linkType,
          linkName: btn.buttonText || null,
          linkPc: normalizeUrl(rawPc),
          linkMobile: normalizeUrl(rawMobile),
          linkIos: normalizeUrl(rawIos),
          linkAndroid: normalizeUrl(rawAndroid),
          ordering: i
        }

        return buttonObj
      })

      return {
        content,
        buttons: btns,
        messageType: navToCode[nav] || ''
      }
    })

    const payload = {
      senderKey,
      name,
      messages
    }

    ;(async () => {
      try {
        await api.chatConsultManageApi().addKakaoAutoMessage({ sendData: payload })
        showAlert(KAKAO_MESSAGE_CONFIG.alertMessage.SUCCESS_REQUEST)

        // refresh kakao auto messages (use senderKey if available)
        if (senderKey) {
          const res = await api.chatConsultManageApi().getKakaoAutoMessage({ sendData: { senderKey } })
          const list = (res && res.data && res.data.data) || (res && res.data) || res
          setKakaoAutoMessages(list || [])
        }
      } catch (err) {
        console.log('addKakaoAutoMessage failed', err)
        showAlert({ title: '', message: '신청 중 오류가 발생했습니다.' })
      }
    })()
  }

  // 탭에 따른 컨텐츠 렌더링
  const renderTabContent = () => {
    switch (activeTab) {
      case 'chat message':
        return (
          <Grid container spacing={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6'>{CHAT_MESSAGE_CONFIG.title}</Typography>
              <Typography variant='body2'>{CHAT_MESSAGE_CONFIG.description}</Typography>
            </Box>
            <Grid size={12} border={1} borderColor='customColors.inputBorder' borderRadius='6px' sx={{ p: 6 }}>
              {CHAT_MESSAGE_CONFIG.inputs.map((input, index) => (
                <Box key={index} sx={{ position: 'relative', mb: 2 }}>
                  <MessageInput
                    name={input.name}
                    required={input.required}
                    placeholder={input.placeholder}
                    maxLength={input.maxLength}
                    value={messageValues[index] || ''}
                    onChange={e => handleMessageChange(index, e)}
                    tooltipContent={input.tooltipContent}
                  />
                  <Box sx={{ position: 'absolute', right: 0, bottom: 4, zIndex: 2 }}>
                    <Button
                      variant='contained'
                      size='small'
                      onClick={() => handleFieldSave(index)}
                      disabled={savingIndex === index || !(messageValues[index] || '').trim()}
                    >
                      저장
                    </Button>
                  </Box>
                </Box>
              ))}
            </Grid>
          </Grid>
        )
      case 'kakao message':
        // 연동이 필요한 경우
        if (linkStatus === KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK) {
          return (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 1,
                minHeight: '260px'
              }}
            >
              <i className='tabler-link' />
              <Typography variant='body2' color='text.secondary'>
                카카오톡 상담톡 연동이 필요합니다.
              </Typography>
              <Button
                variant='outlined'
                color='primary'
                onClick={() => {
                  router.push(`/brand/channel?brandId=${brandId}`)
                }}
                sx={{ mt: 4 }}
              >
                채널 연동 페이지 이동
              </Button>
            </Box>
          )
        }

        return (
          <Grid container direction='column' spacing={6}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='h6'>{KAKAO_MESSAGE_CONFIG.title}</Typography>
              <Typography variant='body2'>{KAKAO_MESSAGE_CONFIG.description}</Typography>
            </Box>
            {/* 카카오 채널 연동 정보는 발신 프로필 및 메시지명 필드로 표시합니다. */}
            <CustomTextField
              fullWidth
              labelText='발신 프로필'
              value={senderProfile}
              InputProps={{
                readOnly: true
              }}
            />

            <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', gap: '10px', alignItems: 'flex-end' }}>
              <Grid size={4} sx={{ flex: 1 }}>
                <CustomTextField
                  fullWidth
                  labelText='등록일'
                  value={registrationDate}
                  InputProps={{
                    readOnly: true
                  }}
                />
              </Grid>
              <Grid size={4} sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: '10px' }}>
                  <CustomTextField
                    fullWidth
                    labelText='승인 상태'
                    value={getApprovalStatusText()}
                    InputProps={{
                      readOnly: true,
                      startAdornment: (
                        <InputAdornment position='start'>
                          <InfoTooltip content={KAKAO_MESSAGE_CONFIG.statusInfo} />
                        </InputAdornment>
                      )
                    }}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-input': {
                        color: getApprovalStatusColor()
                      }
                    }}
                  />
                  {systemMessageCode === 'REQUEST' && (
                    <Button
                      variant='outlined'
                      color='secondary'
                      sx={{ whiteSpace: 'nowrap' }}
                      onClick={() => setCancelDialogOpen(true)}
                    >
                      요청 취소
                    </Button>
                  )}
                  {(systemMessageCode === 'REJECT' || systemMessageCode === 'REJECTED') && (
                    <Button
                      variant='outlined'
                      color='secondary'
                      sx={{ whiteSpace: 'nowrap' }}
                      onClick={() => setIsEditingAfterReject(true)}
                    >
                      메시지 수정
                    </Button>
                  )}
                </Box>
              </Grid>
              <Grid size={4} sx={{ flex: 1 }}>
                <CustomTextField
                  fullWidth
                  required
                  labelText='메시지명'
                  maxLength={20}
                  value={kakaoMessageName}
                  onChange={e => setKakaoMessageName(e.target.value)}
                  placeholder='메시지명을 입력하세요.'
                  disabled={
                    systemMessageCode === 'REQUEST' ||
                    ((systemMessageCode === 'REJECT' || systemMessageCode === 'REJECTED') && !isEditingAfterReject)
                  }
                />
              </Grid>
            </Grid>
            {/** 하단 버튼은 오직 '시스템 메시지 삭제'일 때만 노출합니다. 상단에서 요청취소/메시지수정 등의 보조 액션을 표시합니다. */}
            {(systemMessageCode === 'APPROVE' || systemMessageCode === 'APPROVED') && (
              <Grid size={12} sx={{ display: 'flex', justifyContent: 'flex-start' }}>
                <Button variant='outlined' color='primary' size='small' onClick={handleSave} disabled={isSaveDisabled}>
                  시스템 메시지 삭제
                </Button>
              </Grid>
            )}
          </Grid>
        )
      default:
        return null
    }
  }

  // * 최종 랜더링 컨텐츠
  return (
    <Grid container direction='column' spacing={6}>
      <Grid size={12}>
        <BaseCard fullWidth>
          <TabBox
            tabList={AUTO_MESSAGE_TAB_LIST}
            callbackEvent={handleTabChange}
            activeTab={activeTab}
            marginBottom={4}
            sx={{ px: '30px', py: '15px' }}
          />
          <Grid size={12} borderTop={1} borderColor='divider'>
            <BaseCardContent>{renderTabContent()}</BaseCardContent>
          </Grid>
        </BaseCard>
      </Grid>
      {activeTab === 'kakao message' && (
        <Grid container direction='column' spacing={6} sx={{ width: FULL_WIDTH }}>
          {linkStatus !== KAKAO_COUNSEL_LINK_STATUS.NEEDS_LINK && (
            <>
              <CounselStatusView
                ref={counselStatusViewRef}
                initialData={initialCounselData}
                disabled={
                  systemMessageCode === 'REQUEST' ||
                  ((systemMessageCode === 'REJECT' || systemMessageCode === 'REJECTED') && !isEditingAfterReject)
                }
              />
              <InfoBox
                title={KAKAO_MESSAGE_CONFIG.infoBoxContent[0].title}
                content={KAKAO_MESSAGE_CONFIG.infoBoxContent[0].content}
                icon='tabler-info-circle'
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant='contained'
                  color='primary'
                  onClick={handleKakaoApply}
                  disabled={
                    systemMessageCode === 'REQUEST' ||
                    ((systemMessageCode === 'REJECT' || systemMessageCode === 'REJECTED') && !isEditingAfterReject) ||
                    !kakaoMessageName ||
                    kakaoMessageName.trim() === ''
                  }
                >
                  신청하기
                </Button>
              </Box>
            </>
          )}
        </Grid>
      )}
      {/* 확인 다이얼로그 */}
      <AlertTwc
        title={KAKAO_MESSAGE_CONFIG.alertMessage.SUCCESS_REQUEST.title}
        message={KAKAO_MESSAGE_CONFIG.alertMessage.SUCCESS_REQUEST.message}
        isOpen={confirmDialogOpen}
        useCancel={true}
        setButton={{ name: '신청하기', color: 'primary' }}
        callbackAlertEvent={buttonName => {
          if (buttonName === 'ok') {
            handleConfirmApply()
          } else {
            setConfirmDialogOpen(false)
          }
        }}
      />
      {/* 알림 다이얼로그 */}
      {alertOpen && (
        <AlertTwc
          title={alertMessage.title}
          message={alertMessage.message}
          isOpen={alertOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={closeAlert}
        />
      )}
      {/* 검수 취소 확인 다이얼로그 */}
      <AlertTwc
        title={'카카오톡 상담톡 시스템 메시지 검수 요청을 취소합니다.'}
        message={'입력 메시지가 초기화되며,\n카카오톡 상담톡 기본 메시지로 자동 설정됩니다.'}
        isOpen={cancelDialogOpen}
        useCancel={true}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={buttonName => {
          if (buttonName === 'ok') {
            ;(async () => {
              try {
                const senderKey = kakaoSenderKey || kakaoChannelInfo?.dataJson?.senderKey || ''
                if (!senderKey) {
                  showAlert({ title: '', message: '발신자키가 없습니다.' })
                  setCancelDialogOpen(false)
                  return
                }

                await api.chatConsultManageApi().cancelKakaoAutoMessage({ sendData: { senderKey } })
                showAlert({ title: '', message: '검수 요청이 취소되었습니다.' })

                // refresh kakao auto messages
                const res = await api.chatConsultManageApi().getKakaoAutoMessage({ sendData: { senderKey } })
                const list = (res && res.data && res.data.data) || (res && res.data) || res
                setKakaoAutoMessages(list || [])
                setIsEditingAfterReject(false)
              } catch (err) {
                console.error('cancelKakaoAutoMessage failed', err)
                showAlert({ title: '', message: '취소 중 오류가 발생했습니다.' })
              } finally {
                setCancelDialogOpen(false)
              }
            })()
          } else {
            setCancelDialogOpen(false)
          }
        }}
      />
    </Grid>
  )
}

export default AutoMessage
