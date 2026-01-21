'use client'

import { useCallback, useState, useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'

/* MUI Imports */
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import Typography from '@mui/material/Typography'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'

/* brand API Imports */
import api from '@/api/brandApi'

/* Utils Imports */
import { makeExcelFileUrl } from '@/utils/download/downloadFile'

const AddAssistantDialog = ({ isOpen, callbackClose, brandId, aiFaqAssistantData }) => {
  const defaultValues = {
    assistantName: ''
  }

  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)

  const [successDialogOpen, setSuccessDialogOpen] = useState(false) // 등록 성공
  const [warrningDialogOpen, setWarrningDialogOpen] = useState(false) // 등록 경고 (중복)
  const [failRegisterDialogOpen, setFailRegisterDialogOpen] = useState(false) // 등록 실패 (파일오류 등)

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm({
    defaultValues,
    mode: 'onChange'
  })

  // 파일 변경 핸들러
  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
      console.log('업로드된 파일:', file)
    }
  }

  // 파일 제거 핸들러
  const handleRemoveFile = () => {
    setUploadedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // 샘플 다운로드 핸들러
  const handleSampleDownload = () => {
    // TODO: 샘플 파일 다운로드 로직 구현
    console.log('샘플 다운로드')
    api
      .faqAssistantApi()
      .sampleFaqDownload()
      .then(res => {
        try {
          if (res.status !== 200) {
            // this.$alertMsg('다운로드에 실패하였습니다.')
            console.log('다운로드에 실패하였습니다.')
          } else {
            makeExcelFileUrl(res)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => console.error('faqAssistantApi: getAIFaqSettings error ->', err))
  }

  // Dialog 닫을 때 폼 및 파일 초기화
  const handleClose = useCallback(
    (event, reason) => {
      reset(defaultValues)
      setUploadedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      // TODO: 갱신된 리스트 불러오기

      callbackClose?.()
    },
    [reset, defaultValues, callbackClose]
  )

  // 어시스턴트 등록 핸들러
  const onSubmit = data => {
    console.log('등록 data ', data, uploadedFile)

    // 이미 사용중인 어시스턴트명 입니다. 검사

    try {
      const formData = new FormData()
      formData.append('assistanceName', data.assistantName)
      formData.append('file', uploadedFile)

      api
        .faqAssistantApi()
        .createAIFaqAssistant(brandId, formData)
        .then(res => {
          if (res.status !== 200) {
            setFailRegisterDialogOpen(true)
            // this.$alertMsg(
            //   '파일 데이터 또는 파일 형식 오류로<br />등록이 되지 않았습니다.<br />다시 확인하고 등록해 주세요.'
            // )
          } else {
            // 2. 성공 시에만 성공 다이얼로그
            setSuccessDialogOpen(true)
          }
        })
        .catch(err => console.error('어시스턴트 삭제 실패:', err))
    } catch (error) {
      console.error('어시스턴트 삭제 실패:', error)

      // 실패 안내 UI (toast, alert 등)
      // setErrorDialogOpen(true)
    } finally {
      // 3. 모든 처리 이후 상태 정리
      setUploadedFile(null)
    }

    handleClose()
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  return (
    <>
      <Dialog
        maxWidth='sm' // 650px
        fullWidth
        open={isOpen}
        onClose={handleClose}
        TransitionComponent={Fade}
      >
        <CustomDialogTitle title='어시스턴트 등록' />

        <DialogContent>
          <Grid container spacing={4} sx={{ px: '28px', display: 'flex', flexDirection: 'column', gap: 6 }}>
            {/* 어시스턴트명 */}
            <Grid size={12}>
              <Controller
                name='assistantName'
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='어시스턴트명'
                    required
                    maxLength={50}
                    value={field.value || ''}
                    placeholder='어시스턴트명을 입력하세요.'
                    error={Boolean(errors.assistantName)}
                    {...(errors.assistantName && { helperText: errors.assistantName.message })}
                  />
                )}
              />
            </Grid>

            {/* 샘플 다운로드 */}
            <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
              <Button variant='tonal' color='success' onClick={handleSampleDownload} size='small'>
                샘플 다운로드
              </Button>
              <Typography variant='body2' color='text.secondary'>
                샘플 파일을 다운로드하여 정보를 작성합니다.
              </Typography>
            </Grid>

            {/* 파일 업로드 */}
            <Grid size={12}>
              <FileUploadWithChip
                accept='.xlsx'
                uploadedFile={uploadedFile}
                fileInputRef={fileInputRef}
                onFileChange={handleFileChange}
                onRemoveFile={handleRemoveFile}
                useBytesToMB={false}
                useStorage='false'
              />
            </Grid>
          </Grid>
        </DialogContent>

        <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
          <Button variant='tonal' color='secondary' onClick={handleClose}>
            취소
          </Button>
          <Button variant='contained' color='primary' onClick={handleSubmit(onSubmit)}>
            등록
          </Button>
        </DialogActions>

        {/* 등록 완료 알림 */}
        <AlertTwc
          title=''
          message='등록되었습니다.'
          isOpen={successDialogOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleSuccessDialogClose}
        />

        {/* 등록 경고 (중복) */}
        <AlertTwc
          title=''
          message='이미 사용 중인 어시스턴트명입니다.'
          isOpen={warrningDialogOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleSuccessDialogClose}
        />

        {/* 등록 실패 (파일오류 등) */}
        <AlertTwc
          title=''
          message='파일 데이터 또는 파일 형식 오류로 등록이 되지 않았습니다.<br/>다시 확인하고 등록해주세요.'
          isOpen={failRegisterDialogOpen}
          useCancel={false}
          setButton={{ name: '확인', color: 'primary' }}
          callbackAlertEvent={handleSuccessDialogClose}
        />
      </Dialog>
    </>
  )
}

export default AddAssistantDialog
