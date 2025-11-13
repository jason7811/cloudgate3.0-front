import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import { Box } from '@mui/material'
import FileUploaderSingle from '@components/FileUploader/SingleUploader'
import { useDropzoneFile } from '@/utils/dropzone'
import { DROPZONE_CONFIG_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { AlertTwc } from '@components/AlertTwc'
import { useAlert } from '@components/AlertTwc'

const SurveyRegister = () => {
  const { showAlert, alertOpen, alertMessage, closeAlert } = useAlert()

  const { files, dropzoneDisabled, getRootProps, getInputProps, handleRemoveFile } = useDropzoneFile({
    config: DROPZONE_CONFIG_IMAGE,
    showAlert
  })

  return (
    <>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>
            설문조사 기간{' '}
            <Typography component='span' color='primary.main'>
              *
            </Typography>
          </Typography>
          <Box pt={'16px'} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
            <CustomTextField label='시작일' sx={{ flex: 1 }} placeholder='시작일을 선택해주세요.' />
            <Typography sx={{ marginTop: '28px', flexShrink: 0 }}>~</Typography>
            <CustomTextField label='종료일' sx={{ flex: 1 }} placeholder='종료일을 선택해주세요.' />
          </Box>
        </BrandCardContent>
      </BrandCard>
      <BrandCard sx={{ height: '245px' }}>
        <BrandCardContent sx={{ p: 0, height: '100%' }}>
          <FileUploaderSingle
            files={files}
            onRemoveFile={handleRemoveFile}
            dropzoneDisabled={dropzoneDisabled}
            dropzoneConfig={DROPZONE_CONFIG_IMAGE}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
          />
        </BrandCardContent>
      </BrandCard>
      <AlertTwc open={alertOpen} message={alertMessage} onClose={closeAlert} />
    </>
  )
}

export default SurveyRegister
