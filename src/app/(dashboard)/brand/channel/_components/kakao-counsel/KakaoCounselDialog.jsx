'use client'

import { useState, useCallback, useEffect } from 'react'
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
  const [pendingApiList, setPendingApiList] = useState(null)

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
    setPendingApiList(null)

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
    // 연동 버튼 활성화 조건:
    // - 카테고리(대/중/소)와 검색용 아이디, 휴대폰 번호는 항상 필요
    // - 인증은 이미 검증된 상태(isValidKakaoAccount)이거나 사용자가 직접 입력한 kakaoCounselAuthToken 중 하나면 허용
    Boolean(category) &&
    Boolean(subCategory) &&
    Boolean(minorCategory) &&
    Boolean(kakaoCounselChannelId?.trim()) &&
    Boolean(kakaoCounselChannelPhoneNumber?.trim()) &&
    (isValidKakaoAccount || Boolean(kakaoCounselAuthToken?.trim()))

  const statusText = isLinked ? '연동 완료' : '연동 전'

  const handleCategoryChange = useCallback(
    (type, value) => {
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

  const onSubmit = async data => {
    // 제출 처리

    // 요청 페이로드 구성
    const categoryCode = `${data.category ?? ''}${data.subCategory ?? ''}${data.minorCategory ?? ''}`

    const payload = {
      channelName: 'KAKAO_TALK',
      kakaoChannelDataCreateRequest: {
        plusFriendId: data.kakaoCounselChannelId,
        phoneNumber: data.kakaoCounselChannelPhoneNumber,
        token: data.kakaoToken,
        categoryCode
      }
    }

    try {
      await api.channelLinkApi().requestKakaoConnect({ brandId, sendData: payload })

      // 연동 성공 후 전체 채널 목록을 재조회하고 성공 얼럿을 띄운다.
      try {
        const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
        const apiList = allRes?.data || []
        setPendingApiList(apiList)
        setIsLinkSuccessAlertOpen(true)
      } catch (fetchErr) {
        // getAllChannelInfo failed after connect; still show success alert and close modal.
        setPendingApiList(null)
        setIsLinkSuccessAlertOpen(true)
      }
    } catch (err) {
      // requestKakaoConnect failed
      // 실패 시 사용자 알림은 현재 없음
    }
  }

  const handleLinkSuccessAlertConfirm = () => {
    setIsLinkSuccessAlertOpen(false)
    // 성공 얼럿 확인 시 모달 닫고 부모에 apiList 전달(있다면)
    if (pendingApiList) {
      onClose({ action: 'refreshChannels', apiList: pendingApiList })
      setPendingApiList(null)
    } else {
      onClose({})
    }
  }

  const handleTokenSuccessAlertConfirm = () => {
    setIsOpenValidAccountAlertOpen(false)
  }

  const handleUnlink = async () => {
    // 연동 해지 클릭 - 상담방 존재 여부 확인

    if (!channel || !channel.id) {
      // setIsNomalUnlinkedConfirmAlertOpen(true)
      return
    }

    try {
      const sendData = { brandId, moduleChannelId: channel.id }
      const res = await api.brandManagement().checkActiveChatRoom({ sendData })
      const exists = Boolean(res?.data?.exists)
      // use exists

      if (exists) {
        setIsExistChatUnlinkedConfirmAlertOpen(true)
      } else {
        setIsNomalUnlinkedConfirmAlertOpen(true)
      }
    } catch (err) {
      // checkActiveChatRoom failed
    }
  }

  const handleExistChatUnlinkedConfirmAlertConfirm = buttonName => {
    setIsExistChatUnlinkedConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      ;(async () => {
        try {
          await api.channelLinkApi().requestKakaoDisconnect({ moduleChannelId: channel.id, sendData: { brandId } })

          // 연동 해지 후 전체 채널 상태를 다시 조회하여 부모에 전달 (상위 컴포넌트가 상태를 갱신할 수 있도록)
          try {
            const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
            const apiList = allRes?.data || []
            // 부모에서 처리하도록 payload로 전달
            onClose({ action: 'refreshChannels', apiList })
          } catch (fetchErr) {
            // getAllChannelInfo failed after disconnect (exist-chat); close dialog without refresh
            onClose({})
          }
        } catch (err) {
          // requestKakaoDisconnect failed (exist-chat)
        }
      })()
    }
  }

  const handleNomalUnlinkedConfirmAlertConfirm = buttonName => {
    setIsNomalUnlinkedConfirmAlertOpen(false)
    if (buttonName === 'ok') {
      ;(async () => {
        try {
          await api.channelLinkApi().requestKakaoDisconnect({ moduleChannelId: channel.id, sendData: { brandId } })

          // 연동 해지 후 전체 채널 상태를 다시 조회하여 부모에 전달 (상위 컴포넌트가 상태를 갱신할 수 있도록)
          try {
            const allRes = await api.channelLinkApi().getAllChannelInfo({ brandId })
            const apiList = allRes?.data || []
            onClose({ action: 'refreshChannels', apiList })
          } catch (fetchErr) {
            // getAllChannelInfo failed after disconnect (normal-unlink); close dialog without refresh
            onClose({})
          }
        } catch (err) {
          // requestKakaoDisconnect failed (normal-unlink)
        }
      })()
    }
  }

  const filteredCategoryOptionsData = categoryOptionsData

  // 상태 변경 관련 추가 로직 없음

  const handleDialogClose = action => {
    // 다이얼로그 단순 닫기 처리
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
