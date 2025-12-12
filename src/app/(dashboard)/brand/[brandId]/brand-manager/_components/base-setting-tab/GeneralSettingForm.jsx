'use client'

/* React Hook Form Imports */
import { Controller } from 'react-hook-form'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import TextCountLabel from '@components/TextCountLabel/TextCountLabel'
import BaseSettingTitleCard from '@/@brand/components/BaseTitleCard'
import FileUploadWithChip from '@/components/FileUploadWithChip'

/* Hooks Imports */
import { useGeneralSetting } from '@features/brand/brand-manager/hooks'

const GeneralSettingForm = () => {
  const {
    brandName,
    uploadedFile,
    fileInputRef,
    control,
    ticketId,
    handleFileChange,
    handleRemoveFile,
    handleDownloadFile,
    bytesToMB,
    MAX_FILE_SIZE_MB
  } = useGeneralSetting()

  const handleSave = () => {
    console.log('저장')
  }

  return (
    <Grid container direction='column'>
      <BaseSettingTitleCard
        title='기본 설정'
        subtitle='지점의 기본 정보를 설정합니다.'
        onSave={handleSave}
        showSaveButton={true}
      >
        {/* 지점명 */}
        <Grid size={{ xs: 12 }}>
          <Controller
            name='contentName'
            control={control}
            render={({ field, fieldState: { error } }) => (
              <CustomTextField
                {...field}
                fullWidth
                labelText='지점명'
                placeholder='지점명을 입력하세요.'
                value={field.value || ''}
                error={!!error}
                helperText={error?.message}
                disabled={!!brandName}
              />
            )}
          />
        </Grid>

        {/* 티켓id/중복체크버튼 | 홈페이지 url */}
        <Grid size={{ xs: 12 }} container spacing={6}>
          <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', gap: '10px' }}>
            <Controller
              name='ticketId'
              control={control}
              render={({ field, fieldState: { error } }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  required
                  labelText='티켓 ID'
                  placeholder='티켓 ID를 입력하세요.'
                  value={field.value || ''}
                  error={!!error}
                  helperText={error?.message}
                />
              )}
            />
            <Button
              variant='outlined'
              color='secondary'
              disabled={!ticketId.trim()}
              sx={{ whiteSpace: 'nowrap', px: 5, height: 'fit-content', alignSelf: 'flex-end' }}
            >
              중복체크
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='homepageUrl'
              control={control}
              render={({ field, fieldState: { error } }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  labelText='홈페이지 URL'
                  placeholder='홈페이지 URL을 입력하세요.'
                  value={field.value || ''}
                  error={!!error}
                  helperText={error?.message}
                />
              )}
            />
          </Grid>
        </Grid>

        {/* 사업자명 | 사업자 등록번호 */}
        <Grid size={{ xs: 12 }} container spacing={6}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='businessName'
              control={control}
              render={({ field }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  labelText='사업자명'
                  placeholder='사업자명을 입력하세요.'
                  value={field.value || ''}
                />
              )}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Controller
              name='businessRegistrationNumber'
              control={control}
              render={({ field, fieldState: { error } }) => (
                <CustomTextField
                  {...field}
                  fullWidth
                  labelText='사업자 등록번호'
                  placeholder='ex) 111-00-12345'
                  value={field.value || ''}
                  error={!!error}
                  helperText={error?.message}
                />
              )}
            />
          </Grid>
        </Grid>

        {/* 사업자 등록증 */}
        <Grid size={{ xs: 12 }}>
          <FileUploadWithChip
            label='사업자 등록증'
            accept='.pdf,.jpg,.jpeg,.png'
            maxFileSizeMB={MAX_FILE_SIZE_MB}
            uploadedFile={uploadedFile}
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
            onRemoveFile={handleRemoveFile}
            onDownloadFile={handleDownloadFile}
            bytesToMB={bytesToMB}
          />
        </Grid>

        {/* 지점 소개 */}
        <Grid size={{ xs: 12 }}>
          <Controller
            name='storeIntroduction'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                labelText='지점 소개'
                placeholder='지점 소개를 입력하세요.'
                multiline
                maxLength={200}
                rows={4}
                value={field.value || ''}
                inputProps={{ maxLength: 200 }}
              />
            )}
          />
        </Grid>
      </BaseSettingTitleCard>
    </Grid>
  )
}

export default GeneralSettingForm
