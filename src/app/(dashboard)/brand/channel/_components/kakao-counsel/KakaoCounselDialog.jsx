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
import { KAKAO_COUNSEL_DIALOG_TITLE, KAKAO_COUNSEL_DIALOG_SUBTITLE, KAKAO_COUNSEL_SUCCESS_MESSAGE } from '../const'
import { DIALOG_WIDTH } from '@brand/config/sizeConfig'

/**
 * 카카오 상담톡 연동 다이얼로그
 */
const KakaoCounselDialog = ({ isLinked, channel, onClose, brandId, isOpen }) => {
  const {
    // 상태
    statusText,
    isLinkSuccessAlertOpen,

    // 폼
    control,
    handleSubmit,
    setValue,
    errors,

    // 폼 값
    category,
    subCategory,
    detailCategory,

    // 카테고리
    categoryManagement,
    filteredCategoryOptionsData,

    // 버튼 활성화
    isTokenSendEnabled,
    isLinkEnabled,

    // 핸들러
    handleTokenSend,
    handleCategoryChange,
    onSubmit,
    handleLinkSuccessAlertConfirm,
    handleUnlink
  } = useKakaoCounselDialog({ isLinked, channel, onClose, brandId, isOpen })

  // 연동 완료 상태 렌더링
  if (isLinked && channel) {
    return (
      <Dialog
        maxWidth='sm' // 650px
        fullWidth
        open={isOpen}
        onClose={onClose}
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
      onClose={onClose}
      TransitionComponent={Fade}
    >
      <CustomDialogTitle title={KAKAO_COUNSEL_DIALOG_TITLE} subtitle={KAKAO_COUNSEL_DIALOG_SUBTITLE} />
      <DialogContent sx={{ px: 11, py: 6 }}>
        <UnlinkedView
          control={control}
          errors={errors}
          category={category}
          subCategory={subCategory}
          detailCategory={detailCategory}
          filteredCategoryOptionsData={filteredCategoryOptionsData}
          handleCategoryChange={handleCategoryChange}
          setValue={setValue}
          categoryManagement={categoryManagement}
          isTokenSendEnabled={isTokenSendEnabled}
          isLinkEnabled={isLinkEnabled}
          statusText={statusText}
          onTokenSend={handleTokenSend}
          onSubmit={handleSubmit(onSubmit)}
        />
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={onClose}>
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
    </Dialog>
  )
}

export default KakaoCounselDialog
