'use client'

import { useState, useRef, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

/* Core Components Imports */
import CustomTextField from '@core/components/mui/TextField'

/* Custom Components Imports */
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import FileUploadWithChip from '@/components/inputs/FileUploadWithChip'
import { VALIDATION_SCHEMAS } from '@/utils/validation/validator'
import { useBrandName } from '@/components/navigation/TitleHeader/hooks/useBrandName'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { useAlert } from '@/components/dialog/AlertTwc/useAlert'

/* brand API Imports */
import api from '@/api/brandApi'

const GeneralSettingForm = ({ baseData }) => {
  // useGeneralSetting 로직 통합
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const brandName = useBrandName(brandId)

  const [uploadedFile, setUploadedFile] = useState(null)
  const [uploadedFileUrl, setUploadedFileUrl] = useState(null)
  // const [profileImage, setProfileImage] = useState(null)
  const [profileImageFile, setProfileImageFile] = useState(null) // File
  const [profileImageUrl, setProfileImageUrl] = useState('') // string
  const [originalSettingData, setOriginalSettingData] = useState({})

  const fileInputRef = useRef(null)
  const profileImageInputRef = useRef(null)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()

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
      ticketSymbol: '',
      homepageUrl: '',
      businessName: '',
      businessRegistrationNumber: '',
      storeIntroduction: '',
      businessLicensePath: '',
      brandIconPath: ''
    },
    mode: 'onChange',
    resolver: yupResolver(VALIDATION_SCHEMAS.baseSetting)
  })

  const contentName = watch('contentName')
  const ticketSymbol = watch('ticketSymbol')
  const homepageUrl = watch('homepageUrl')
  const businessName = watch('businessName')
  const businessRegistrationNumber = watch('businessRegistrationNumber')
  const storeIntroduction = watch('storeIntroduction')
  const businessLicensePath = watch('businessLicensePath')
  const brandIconPath = watch('brandIconPath')

  useEffect(() => {
    if (baseData) {
      setOriginalSettingData(baseData)
    }
  }, [baseData])

  useEffect(() => {
    if (!baseData) return

    reset({
      contentName: baseData.brandName ?? '',
      ticketSymbol: baseData.ticketSymbol ?? '',
      homepageUrl: baseData.homepageUrl ?? '',
      businessName: baseData.businessName ?? '',
      businessRegistrationNumber: baseData.businessNumber ?? '',
      storeIntroduction: baseData.introduce ?? '',
      businessLicensePath: baseData.businessLicense ?? '',
      brandIconPath: baseData.brandIcon ?? ''
    })

    // 파일/이미지는 form 외부 state
    if (baseData.businessLicense) {
      setUploadedFileUrl(baseData.businessLicense)
    }

    if (baseData.brandIcon) {
      setProfileImageUrl(baseData.brandIcon)
    }
  }, [baseData, reset])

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

  const handleProfileImageChange = event => {
    const file = event.target.files?.[0]

    if (file) {
      // 파일 크기 체크 (2MB)
      if (file.size > 2 * 1024 * 1024) {
        showAlert({ message: '파일 크기는 2MB를 초과할 수 없습니다.' })

        return
      }

      // 파일 타입 체크
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']

      if (!allowedTypes.includes(file.type)) {
        showAlert({ message: 'JPG, PNG, JPEG 파일만 업로드 가능합니다.' })

        return
      }

      // setProfileImage(file)
      setProfileImageFile(file)
      setProfileImageUrl(URL.createObjectURL(file))
    }
  }

  const handleRemoveProfileImage = () => {
    // setProfileImage(null)
    setProfileImageFile(null)
    setProfileImageUrl('')

    if (profileImageInputRef.current) {
      profileImageInputRef.current.value = ''
    }
  }

  const handleDuplicateCheck = () => {
    const Data = {
      ticketSymbol: ticketSymbol
    }
    api
      .brandManagement()
      .checkDuplicateTid(Data)
      .then(res => {
        try {
          if (res.data.code === 0) {
            // this.$alertMsg('사용 가능한 티켓 ID입니다.')
            console.log('사용 가능한 티켓 ID입니다.')
          } else {
            // this.$alertMsg(data.message)
            console.log(res.data.message)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => {
        console.log('CounselNotice 항목 삭제 error ->', err)
      })
  }

  const handleSave = () => {
    const Data = {
      brandId: brandId,
      sendData: {
        brandIcon: brandIconPath || '',
        homepageUrl: homepageUrl || '',
        introduce: storeIntroduction || '',
        ticketSymbol: ticketSymbol || '',
        brandInfo: {
          businessLicense: businessLicensePath || '',
          businessName: businessName || '',
          businessNumber: businessRegistrationNumber || ''
        }
      }
    }
    api
      .brandManagement()
      .saveBrandSettings(Data)
      .then(res => {
        try {
          if (res.data.code === 0) {
            // const payload = res?.data?.data ?? res?.data ?? res
            // 완료 알림 표시 (초기화 시 설정한 메시지 사용)
            successAlert.showAlert(successAlert.alertMessage)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => {
        console.log('CounselNotice 항목 삭제 error ->', err)
      })
  }

  return (
    <Grid container direction='column'>
      <BaseTitleCard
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
              name='ticketSymbol'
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
              disabled={!ticketSymbol.trim()}
              onClick={handleDuplicateCheck}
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
            maxFileSizeMB='2'
            uploadedFileUrl={uploadedFileUrl}
            uploadedFile={uploadedFile}
            fileInputRef={fileInputRef}
            onFileChange={handleFileChange}
            onRemoveFile={handleRemoveFile}
            useBytesToMB={true}
          />
        </Grid>

        {/* 지점 소개 & 프로필 이미지 */}
        <Grid size={{ xs: 12 }}>
          <Grid container spacing={6} sx={{ alignItems: 'flex-end' }}>
            {/* 지점 소개 */}
            <Grid size={6}>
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

            {/* 프로필 이미지 */}
            <Grid size={6}>
              <Typography variant='InputLabel' color='text.primary' component='div' sx={{ mb: 1 }}>
                프로필 이미지{' '}
                <Box component='span' sx={{ color: 'text.disabled' }}>
                  (
                </Box>
                <Box component='span' sx={{ color: 'primary.main' }}>
                  {profileImageFile ? (profileImageFile.size / (1024 * 1024)).toFixed(1) : '0'}MB
                </Box>
                <Box component='span' sx={{ color: 'text.disabled' }}>
                  /2MB)
                </Box>
              </Typography>
              <Box sx={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                {/* 왼쪽: 이미지 미리보기 */}
                <Box
                  sx={{
                    width: '100px',
                    height: '100px',
                    border: '1px solid',
                    borderColor: 'customColors.inputBorder',
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    backgroundColor: 'action.hover',
                    flexShrink: 0
                  }}
                >
                  {profileImageUrl ? (
                    <img
                      // src={URL.createObjectURL(profileImage)}
                      src={profileImageUrl}
                      alt='프로필 이미지'
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  ) : (
                    <i className='tabler-photo' style={{ fontSize: '20px', color: 'text.disabled' }} />
                  )}
                </Box>

                {/* 오른쪽: 정보 및 버튼 */}
                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '16px'
                  }}
                >
                  <Box>
                    <Typography variant='body2' color='text.secondary'>
                      최소 사이즈 : 150x150
                    </Typography>
                    <Typography variant='body2' color='text.secondary'>
                      이미지 확장자 : JPG, PNG, JPEG
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', gap: '10px' }}>
                    <Button
                      variant='contained'
                      color='primary'
                      size='small'
                      onClick={() => profileImageInputRef.current?.click()}
                    >
                      파일 업로드
                    </Button>
                    <Button
                      variant='tonal'
                      color='secondary'
                      size='small'
                      onClick={handleRemoveProfileImage}
                      disabled={!profileImageFile}
                    >
                      초기화
                    </Button>
                    <input
                      ref={profileImageInputRef}
                      type='file'
                      accept='image/jpeg,image/jpg,image/png'
                      onChange={handleProfileImageChange}
                      style={{ display: 'none' }}
                    />
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Grid>
      </BaseTitleCard>
      <AlertTwc message={alertMessage.message} isOpen={alertOpen} callbackAlertEvent={closeAlert} />
    </Grid>
  )
}

export default GeneralSettingForm
