'use client'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Fade from '@mui/material/Fade'

// Custom Components Imports
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import { AlertTwc } from '@/components/dialog/AlertTwc'

// Hooks Imports
import { useKakaoCounselDialog } from './hooks/useKakaoCounselDialog'

// Local Imports
import LinkedView from './view/LinkedView'
import UnlinkedView from './view/UnlinkedView'
import {
  KAKAO_COUNSEL_DIALOG_TITLE,
  KAKAO_COUNSEL_DIALOG_SUBTITLE,
  KAKAO_COUNSEL_SUCCESS_MESSAGE,
  KAKAO_TOKEN_SEND_SUCCESS_MESSAGE
} from '../const'
import { DIALOG_WIDTH } from '@brand/config/sizeConfig'
import { useEffect } from 'react'

/**
 * 카카오 상담톡 연동 다이얼로그
 */
const KakaoCounselDialog = ({ isLinked, channel, onClose, brandId, isOpen }) => {
  const {
    // 상태
    isLinkSuccessAlertOpen,
    statusText,
    isValidKakaoAccount, // 유효한 카카오 계정 상태 추가
    isOpenValidAccountAlertOpen, // 토큰 발송 성공 알림창 상태 추가

    // 폼
    control,
    handleSubmit,
    setValue,
    errors,

    // 폼 값
    category,
    subCategory,
    minorCategory,

    // 카테고리
    filteredCategoryOptionsData,

    // 버튼 활성화
    isTokenSendEnabled,
    isLinkEnabled,

    // 핸들러
    handleTokenSend,
    handleCategoryChange,
    onSubmit,
    handleLinkSuccessAlertConfirm,
    handleTokenSuccessAlertConfirm,
    handleUnlink
  } = useKakaoCounselDialog({ isLinked, channel, onClose, brandId, isOpen })

  useEffect(() => {
    console.log('KakaoCounselDialog - isLinked:', isLinked)
    console.log('KakaoCounselDialog - channel:', channel)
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
