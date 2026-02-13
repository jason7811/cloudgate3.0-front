'use client'

import { useState, useMemo, useCallback, useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { AlertTwc } from '@/components/dialog/AlertTwc'

// Utilities
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'

// API
import api from '@/api/brandApi'

// Local Imports
import LinkedView from './view/LinkedView'
import UnlinkedView from './view/UnlinkedView'
import {
  KAKAO_COUNSEL_DIALOG_TITLE,
  KAKAO_COUNSEL_DIALOG_SUBTITLE,
  KAKAO_COUNSEL_SUCCESS_MESSAGE,
  KAKAO_TOKEN_SEND_SUCCESS_MESSAGE,
  KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_TITLE,
  KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_SUBTITLE,
  KAKAO_COUNSEL_UNLINK_DIALOG_TITLE,
  KAKAO_COUNSEL_UNLINK_DIALOG_SUBTITLE
} from '../const'

/**
 * 카카오 상담톡 연동 다이얼로그
 */
const KakaoCounselDialog = ({ isLinked, channel, onClose, brandId, isOpen }) => {
  // 상태 관리
  const [isLinkSuccessAlertOpen, setIsLinkSuccessAlertOpen] = useState(false)

  const [isValidKakaoAccount, setIsValidKakaoAccount] = useState(false)
  const [isOpenValidAccountAlertOpen, setIsOpenValidAccountAlertOpen] = useState(false)
  const [isExistChatUnlinkedConfirmAlertOpen, setIsExistChatUnlinkedConfirmAlertOpen] = useState(false) // 상담방 존제
  const [isNomalUnlinkedConfirmAlertOpen, setIsNomalUnlinkedConfirmAlertOpen] = useState(false) // 일반 연동 해지

  // 폼 관리
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors }
  } = useForm({
    resolver: yupResolver(VALIDATION_SCHEMAS.kakaoCounsel),
    mode: 'onChange',
    defaultValues: {
      kakaoCounselChannelId: '',
      kakaoCounselChannelPhoneNumber: '',
      kakaoToken: '',
      category: '',
      subCategory: '',
      minorCategory: '',
      kakaoCounselAuthToken: ''
    }
  })

  // 폼 값 감시
  const category = watch('category')
  const subCategory = watch('subCategory')
  const minorCategory = watch('minorCategory')
  const kakaoCounselChannelId = watch('kakaoCounselChannelId')
  const kakaoCounselChannelPhoneNumber = watch('kakaoCounselChannelPhoneNumber')
  const kakaoCounselAuthToken = watch('kakaoCounselAuthToken')

  // 카테고리 옵션 데이터
  const [categoryOptionsData, setCategoryOptionsData] = useState({ category: [], subCategory: [], minorCategory: [] })

  useEffect(() => {
    if (!isOpen) return

    reset()
    setIsValidKakaoAccount(false)
    setIsOpenValidAccountAlertOpen(false)

    setCategoryOptionsData({ category: [], subCategory: [], minorCategory: [] })
  }, [isOpen, reset])

  // 대분류 조회
  useEffect(() => {
    if (!isOpen) return

    api
      .channelLinkApi()
      .getKakaoCategories({
        sendData: { categoryType: 'MAJOR', parentMajorCode: null, parentMiddleCode: null }
      })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({ id: item.code, name: item.name }))
        setCategoryOptionsData(prev => ({ ...prev, category: mapped }))
      })
  }, [isOpen])

  // 중분류 조회
  useEffect(() => {
    if (!category) return

    api
      .channelLinkApi()
      .getKakaoCategories({ sendData: { categoryType: 'MIDDLE', parentMajorCode: category, parentMiddleCode: null } })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({ id: item.code, name: item.name }))
        setCategoryOptionsData(prev => ({ ...prev, subCategory: mapped, minorCategory: [] }))
      })
  }, [category])

  // 소분류 조회
  useEffect(() => {
    if (!category || !subCategory) return

    api
      .channelLinkApi()
      .getKakaoCategories({
        sendData: { categoryType: 'MINOR', parentMajorCode: category, parentMiddleCode: subCategory }
      })
      .then(res => {
        const mapped = (res?.data ?? []).map(item => ({ id: item.code, name: item.name }))
        setCategoryOptionsData(prev => ({ ...prev, minorCategory: mapped }))
      })
  }, [category, subCategory])

  // useEffect(() => {
  //   console.log('category changed:', category)
  //   console.log('subCategory changed:', subCategory)
  //   console.log('minorCategory changed:', minorCategory)
  // }, [category, subCategory, minorCategory])

  // 버튼 활성화 조건
  const isTokenSendEnabled =
    !isValidKakaoAccount && Boolean(kakaoCounselChannelId?.trim()) && Boolean(kakaoCounselChannelPhoneNumber?.trim())

  const isLinkEnabled =
    isValidKakaoAccount &&
    Boolean(category) &&
    Boolean(subCategory) &&
    Boolean(minorCategory) &&
    Boolean(kakaoCounselAuthToken?.trim())

  const statusText = isLinked ? '연동 완료' : '연동 전'

  const handleCategoryChange = useCallback(
    (type, value) => {
      console.log('category changed:', type, value)
      if (type === 'category' && value) {
        setValue('subCategory', '', { shouldValidate: false })
        setValue('minorCategory', '', { shouldValidate: false })
      } else if (type === 'subCategory' && value) {
        setValue('minorCategory', '', { shouldValidate: false })
      }
    },
    [setValue]
  )

  const handleTokenSend = async () => {
    try {
      const sendData = { plusFriendId: kakaoCounselChannelId, phoneNumber: kakaoCounselChannelPhoneNumber }
      const res = await api.channelLinkApi().requestTokenSend({ sendData })
      // console.log('requestTokenSend response:', res)

      if (res.status === 200 && res.data === 'OK') {
        setIsValidKakaoAccount(true)
        setIsOpenValidAccountAlertOpen(true)
        setValue('kakaoCounselAuthToken', '', { shouldValidate: false })
      } else {
        setIsValidKakaoAccount(false)
      }
    } catch (err) {
      // console.log('requestTokenSend error:', err)
      setIsValidKakaoAccount(false)
    }
  }

  const onSubmit = data => {
    console.log('제출 데이터:', data)
    setIsLinkSuccessAlertOpen(true)
  }

  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
  }

  const handleTokenSuccessAlertConfirm = () => {
    setIsOpenValidAccountAlertOpen(false)
  }

  const handleUnlink = async () => {
    console.log('연동 해지 클릭 - 상담방 존재 여부 확인 API 호출 시작')

    if (!channel || !channel.id) {
      console.warn('handleUnlink: channel.id가 없습니다. 기본 일반 연동 해지 확인창을 엽니다.')
      setIsNomalUnlinkedConfirmAlertOpen(true)
      return
    }

    try {
      const sendData = { brandId, moduleChannelId: channel.id }
      const res = await api.brandManagement().checkActiveChatRoom({ sendData })
      // API 예시 응답: { exists: false, accountName: null, brandName: null }
      const exists = Boolean(res?.data?.exists)
      console.log('checkActiveChatRoom response =>', res)

      if (exists) {
        setIsExistChatUnlinkedConfirmAlertOpen(true)
      } else {
        setIsNomalUnlinkedConfirmAlertOpen(true)
      }
    } catch (err) {
      console.error('checkActiveChatRoom error:', err)
      // 실패 시에는 보수적으로 일반 확인창을 띄움
      setIsNomalUnlinkedConfirmAlertOpen(true)
    }
  }

  const handleExistChatUnlinkedConfirmAlertConfirm = buttonName => {
    setIsExistChatUnlinkedConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      // moduleChannelId: 5895로 연동 해지 호출
      ;(async () => {
        try {
          const res = await api
            .channelLinkApi()
            .requestKakaoDisconnect({ moduleChannelId: channel.id, sendData: { brandId } })
          console.log('requestKakaoDisconnect(response) for exist-chat:', res)
          // 연동 해지 후 다이얼로그 닫기
          onClose({})
        } catch (err) {
          console.error('requestKakaoDisconnect error (exist-chat):', err)
        }
      })()
    }
  }

  const handleNomalUnlinkedConfirmAlertConfirm = buttonName => {
    setIsNomalUnlinkedConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      // moduleChannelId: 5895로 연동 해지 호출
      ;(async () => {
        try {
          const res = await api
            .channelLinkApi()
            .requestKakaoDisconnect({ moduleChannelId: channel.id, sendData: { brandId } })
          console.log('requestKakaoDisconnect(response) for normal-unlink:', res)
          // 연동 해지 후 다이얼로그 닫기
          onClose({})
        } catch (err) {
          console.error('requestKakaoDisconnect error (normal-unlink):', err)
        }
      })()
    }
  }

  const filteredCategoryOptionsData = categoryOptionsData

  useEffect(() => {
    // console.log('KakaoCounselDialog - isLinked:', isLinked)
    // console.log('KakaoCounselDialog - channel:', channel)
  }, [channel, isLinked])

  const handleDialogClose = action => {
    console.log('KakaoCounselDialog - handleDialogClose called with action:', action)
    if (action === 'cancel') {
      onClose({}) // 그냥 닫기
      return
    }
    // onClose({
    //   channelType: 'kakao_talk',
    //   step: currentStep || 0,
    //   action,
    //   use: use === 'used' // 부모/저장용은 boolean으로 전달
    // })
  }

  // 연동 완료 상태 렌더링
  if (isLinked && channel) {
    return (
      <Dialog
        maxWidth='sm' // 650px
        fullWidth
        open={isOpen}
        onClose={() => handleDialogClose('kakao_talk')}
        TransitionComponent={Fade}
      >
        <CustomDialogTitle title={KAKAO_COUNSEL_DIALOG_TITLE} subtitle={KAKAO_COUNSEL_DIALOG_SUBTITLE} />
        <DialogContent sx={{ px: 11, py: 6 }}>
          <LinkedView channel={channel} statusText={statusText} onUnlink={handleUnlink} />
        </DialogContent>
        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button variant='contained' color='primary' onClick={onClose}>
            확인
          </Button>
        </DialogActions>
        <AlertTwc
          title={KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_TITLE}
          message={KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_SUBTITLE}
          isOpen={isExistChatUnlinkedConfirmAlertOpen}
          useCancel={true}
          changePosition={true}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleExistChatUnlinkedConfirmAlertConfirm}
        />
        <AlertTwc
          title={KAKAO_COUNSEL_UNLINK_DIALOG_TITLE}
          message={KAKAO_COUNSEL_UNLINK_DIALOG_SUBTITLE}
          isOpen={isNomalUnlinkedConfirmAlertOpen}
          useCancel={true}
          changePosition={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleNomalUnlinkedConfirmAlertConfirm}
        />
        {/* export const KAKAO_COUNSEL_UNLINK_DIALOG_TITLE = '카카오톡 상담톡 연동을 해지하시겠습니까?' export const
      KAKAO_COUNSEL_UNLINK_DIALOG_SUBTITLE = '해지 시 상담톡 발신프로필이 삭제되며,\n복구가 불가능합니다.' export const
      KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_TITLE = '상담중 상태의 상담방이 존재합니다.' export const
      KAKAO_COUNSEL_UNLINK_EXIST_DIALOG_SUBTITLE = '아직 진행 중인 상담이 있습니다.\n채널 연동을 해지하면 남아 있는
      상담은 강제 종료됩니다.\n정말로 해지하시겠습니까?' */}
      </Dialog>
    )
  }

  // 연동 전 상태 렌더링
  return (
    <Dialog
      maxWidth='sm' //650px
      fullWidth
      open={isOpen}
      onClose={() => handleDialogClose('kakao_talk')}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title={KAKAO_COUNSEL_DIALOG_TITLE} subtitle={KAKAO_COUNSEL_DIALOG_SUBTITLE} />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <UnlinkedView
          control={control}
          errors={errors}
          category={category}
          subCategory={subCategory}
          minorCategory={minorCategory}
          filteredCategoryOptionsData={filteredCategoryOptionsData}
          handleCategoryChange={handleCategoryChange}
          setValue={setValue}
          isTokenSendEnabled={isTokenSendEnabled}
          statusText={statusText}
          isValidKakaoAccount={isValidKakaoAccount}
          onTokenSend={handleTokenSend}
          onSubmit={handleSubmit(onSubmit)}
        />
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={() => handleDialogClose('cancel')}>
          취소
        </Button>
        <Button type='submit' variant='contained' color='primary' form='kakao-counsel-form' disabled={!isLinkEnabled}>
          연동
        </Button>
      </DialogActions>
      <AlertTwc
        message={KAKAO_COUNSEL_SUCCESS_MESSAGE}
        isOpen={isLinkSuccessAlertOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleLinkSuccessAlertConfirm}
      />
      <AlertTwc
        message={KAKAO_TOKEN_SEND_SUCCESS_MESSAGE}
        isOpen={isOpenValidAccountAlertOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleTokenSuccessAlertConfirm}
      />
    </Dialog>
  )
}

export default KakaoCounselDialog
