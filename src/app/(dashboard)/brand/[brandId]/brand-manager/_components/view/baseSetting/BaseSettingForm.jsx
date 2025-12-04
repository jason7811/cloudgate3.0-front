'use client'

import { useState, useRef, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import Typography from '@mui/material/Typography'
import { Box } from '@mui/material'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import CustomTextField from '@/@core/components/mui/TextField'
import TextCountLabel from '@/components/TextCountLabel/TextCountLabel'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { yupResolver } from '@hookform/resolvers/yup'
import { useForm, Controller } from 'react-hook-form'
import { alpha } from '@mui/material/styles'
import { useBrandName } from '@/components/TitleHeader/hooks/useBrandName'

// 바이트를 MB로 변환하는 유틸리티 함수
const bytesToMB = ({ bytes, fixed = 2 }) => {
  return (bytes / (1024 * 1024)).toFixed(fixed)
}

const BaseSettingForm = () => {
  const params = useParams()
  const brandId = params?.brandId
  const brandName = useBrandName(brandId)
  const [uploadedFile, setUploadedFile] = useState(null)
  const fileInputRef = useRef(null)
  const MAX_FILE_SIZE_MB = 2 // 최대 파일 크기 2MB

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty, isValid }
  } = useForm({
    defaultValues: {
      contentName: '',
      ticketId: '',
      homepageUrl: '',
      businessName: '',
      businessRegistrationNumber: '',
      storeIntroduction: ''
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.baseSetting)
  })

  const ticketId = watch('ticketId')

  // 브랜드명 자동 입력
  useEffect(() => {
    if (brandName) {
      setValue('contentName', brandName)
    }
  }, [brandName, setValue])

  const handleFileChange = event => {
    const file = event.target.files?.[0]
    if (file) {
      setUploadedFile(file)
    }
  }

  const handleRemoveFile = () => {
    setUploadedFile(null)
    // input 요소의 value를 리셋하여 같은 파일을 다시 선택할 수 있도록 함
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDownloadFile = () => {
    if (!uploadedFile) return

    // Blob URL 생성
    const url = URL.createObjectURL(uploadedFile)
    const link = document.createElement('a')
    link.href = url
    link.download = uploadedFile.name
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    // 메모리 해제
    URL.revokeObjectURL(url)
  }

  return (
    <Grid container direction='column'>
      <BrandCard>
        <BrandCardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>
              <Typography variant='h6'>기본 설정</Typography>
              <Typography variant='body2'>지점의 기본 정보를 설정합니다.</Typography>
            </div>
            <Grid container spacing={4} sx={{ mx: 'auto', width: '100%' }}>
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
                <Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                    <Typography variant='InputLabel' color='text.primary'>
                      사업자 등록증
                    </Typography>
                    <TextCountLabel
                      label=''
                      value={uploadedFile ? parseFloat(bytesToMB({ bytes: uploadedFile.size, fixed: 2 })) : 0}
                      limit={MAX_FILE_SIZE_MB}
                      unit='MB'
                      typoType='body2'
                      sx={{ mt: 0 }}
                    />
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Button
                      variant='contained'
                      color='primary'
                      component='label'
                      size='small'
                      sx={{ px: '14px', py: '6px' }}
                    >
                      파일 업로드
                      <input
                        ref={fileInputRef}
                        type='file'
                        hidden
                        accept='.pdf,.jpg,.jpeg,.png'
                        onChange={handleFileChange}
                      />
                    </Button>
                    {uploadedFile ? (
                      <Chip
                        label={`${uploadedFile.name}`}
                        onDelete={handleRemoveFile}
                        onClick={handleDownloadFile}
                        color='secondary'
                        variant='tonal'
                        sx={{
                          maxWidth: '100%',
                          cursor: 'pointer',
                          '&.MuiChip-root:hover': {
                            backgroundColor: theme => `${alpha(theme.palette.secondary.main, 0.4)} !important`
                          }
                        }}
                      />
                    ) : (
                      <Typography variant='body2'>업로드 된 파일이 없습니다.</Typography>
                    )}
                  </Box>
                </Box>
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
            </Grid>
          </Box>
          {/* 저장 버튼 */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
            <Button variant='contained' color='primary'>
              저장
            </Button>
          </Box>
        </BrandCardContent>
      </BrandCard>
    </Grid>
  )
}

export default BaseSettingForm
