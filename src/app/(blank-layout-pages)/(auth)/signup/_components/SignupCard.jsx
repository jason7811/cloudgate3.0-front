'use client'

import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'

// MUI
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Grid from '@mui/material/Grid2'
import { Box } from '@mui/material'
import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'

// Components
import CustomTextField from '@core/components/mui/TextField'
import { SignupAuthCard, AuthCardContent } from '@/app/(blank-layout-pages)/(auth)/_components/shared'
import { CheckboxTwc } from '@/components/Checkbox'
import { Link } from '@mui/material'
import api from '@/api/api'

export default function SignupCard({
  mode: initialMode = 'owner',
  workspaceName: initialWorkspaceName,
  email: initialEmail
}) {
  const [id, setId] = useState('')
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [isPasswordCheckShown, setIsPasswordCheckShown] = useState(false)

  // mode prop으로 소유자/초대받은 계정 구분
  const isInviteMode = initialMode === 'invite'

  const { control } = useForm({
    defaultValues: {
      workspaceName: initialWorkspaceName || '',
      userId: '',
      password: '',
      passwordConfirm: '',
      name: '',
      phone: '',
      email: initialEmail || '',
      emailVerification: ''
    }
  })

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)
  const handleClickShowPasswordCheck = () => setIsPasswordCheckShown(show => !show)

  // 약관 데이터
  const termsList = [
    { key: 'allAgree', name: '전체 약관동의', variant: 'primary' },
    {
      key: 'termsOfService',
      name: '회원가입 및 이용약관 (필수)',
      href: '/terms/service'
    },
    {
      key: 'privacyPolicy',
      name: '개인정보 수집 및 이용 동의 (필수)',
      href: '/terms/privacy'
    },
    {
      key: 'marketingInfo',
      name: '마케팅 활용 동의 및 광고 수신 동의 (선택)'
    }
  ]

  return (
    <SignupAuthCard>
      <AuthCardContent>
        {/* Header */}
        <Grid container direction='column' alignItems='center' justifyContent='center' sx={{ pb: 6 }}>
          <Typography variant='h4' color='text.primary' sx={{ p: 2 }}>
            클라우드게이트 회원가입
          </Typography>
          <Typography variant='body1' color='text.secondary'>
            {isInviteMode
              ? '초대받은 워크플레이스에 정보를 입력하여 가입을 완료하세요.'
              : '회원가입 후 14일간 무료로 클라우드게이트의 주요 기능을 체험해보세요.'}
          </Typography>
        </Grid>

        {/* Form */}
        <Grid
          container
          spacing={5}
          component='form'
          noValidate
          autoComplete='off'
          sx={{ px: 4, maxWidth: 900, mx: 'auto' }}
        >
          {/* 워크플레이스명/이메일 + 아이디 */}
          <Grid size={{ xs: 12 }} container spacing={6} sx={{ flexGrow: 2 }}>
            {isInviteMode ? (
              // 초대받은 계정: 워크플레이스명 + 이메일 (disabled 상태)
              <>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='workspaceName'
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        labelText='워크플레이스명'
                        placeholder='워크플레이스명을 입력하세요.'
                        disabled
                        value={field.value || ''}
                      />
                    )}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Controller
                    name='email'
                    control={control}
                    render={({ field }) => (
                      <CustomTextField
                        {...field}
                        fullWidth
                        labelText='이메일'
                        placeholder='이메일을 입력하세요.'
                        disabled
                        value={field.value || ''}
                      />
                    )}
                  />
                </Grid>
              </>
            ) : (
              // 소유자 버전: 워크플레이스명
              <Grid size={{ xs: 12, md: 6 }}>
                <Controller
                  name='workspaceName'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      labelText='워크플레이스명'
                      placeholder='워크플레이스명을 입력하세요.'
                      maxLength={20}
                      required
                      value={field.value || ''}
                      inputProps={{ maxLength: 20 }}
                    />
                  )}
                />
              </Grid>
            )}
            {/* 아이디 || 오너 버전: size = 6, 초대 버전: size = 12 */}
            <Grid size={{ xs: 12, md: isInviteMode ? 12 : 6 }} sx={{ display: 'flex', gap: 2 }}>
              <Controller
                name='userId'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='아이디'
                    placeholder='아이디를 입력하세요.'
                    maxLength={20}
                    required
                    value={field.value || ''}
                    inputProps={{ maxLength: 20 }}
                  />
                )}
              />
              <Button
                variant='outlined'
                color='secondary'
                sx={{ whiteSpace: 'nowrap', px: 6, height: 'fit-content', alignSelf: 'flex-end' }}
                onClick={handleDuplicationCheck}
              >
                중복체크
              </Button>
            </Grid>
          </Grid>
          {/* 오너, 초대 버전 공통: 비밀번호 + 비밀번호 확인*/}
          <Grid size={{ xs: 12 }} container spacing={6} sx={{ flexGrow: 2 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='password'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='비밀번호'
                    placeholder='비밀번호를 입력하세요.'
                    required
                    type={isPasswordShown ? 'text' : 'password'}
                    value={field.value || ''}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onClick={handleClickShowPassword}
                              onMouseDown={e => e.preventDefault()}
                            >
                              <i className={isPasswordShown ? 'tabler-eye' : 'tabler-eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='passwordConfirm'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='비밀번호 확인'
                    placeholder='비밀번호를 확인하세요.'
                    required
                    type={isPasswordCheckShown ? 'text' : 'password'}
                    value={field.value || ''}
                    slotProps={{
                      input: {
                        endAdornment: (
                          <InputAdornment position='end'>
                            <IconButton
                              edge='end'
                              onClick={handleClickShowPasswordCheck}
                              onMouseDown={e => e.preventDefault()}
                            >
                              <i className={isPasswordCheckShown ? 'tabler-eye' : 'tabler-eye-off'} />
                            </IconButton>
                          </InputAdornment>
                        )
                      }
                    }}
                  />
                )}
              />
            </Grid>
          </Grid>
          {/* 이름 + 휴대폰 번호 */}
          <Grid size={{ xs: 12 }} container spacing={6} sx={{ flexGrow: 2 }}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='name'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='이름'
                    placeholder='이름을 입력하세요.'
                    required
                    value={field.value || ''}
                  />
                )}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Controller
                name='phone'
                control={control}
                render={({ field }) => (
                  <CustomTextField
                    {...field}
                    fullWidth
                    labelText='휴대폰 번호'
                    placeholder='휴대폰 번호를 입력하세요.'
                    required
                    value={field.value || ''}
                  />
                )}
              />
            </Grid>
          </Grid>
          {/* 오너 버전일 경우에만: 이메일 + 인증번호 */}
          {!isInviteMode && (
            <Grid size={{ xs: 12 }} container spacing={6} sx={{ flexGrow: 2 }}>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', gap: 2 }}>
                <Controller
                  name='email'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      labelText='이메일'
                      placeholder='이메일을 입력하세요.'
                      required
                      value={field.value || ''}
                    />
                  )}
                />
                <Button
                  variant='outlined'
                  color='secondary'
                  sx={{ whiteSpace: 'nowrap', px: 6, mt: '18px', height: 'fit-content', alignSelf: 'flex-end' }}
                >
                  보내기
                </Button>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', gap: 2 }}>
                <Controller
                  name='emailVerification'
                  control={control}
                  render={({ field }) => (
                    <CustomTextField
                      {...field}
                      fullWidth
                      labelText='이메일 인증번호'
                      placeholder='인증번호를 입력하세요.'
                      required
                      value={field.value || ''}
                    />
                  )}
                />
                <Button
                  variant='outlined'
                  color='primary'
                  sx={{ whiteSpace: 'nowrap', px: 6, mt: '18px', height: 'fit-content', alignSelf: 'flex-end' }}
                >
                  인증
                </Button>
              </Grid>
            </Grid>
          )}
          {/* 공통: 약관 동의 버튼 */}
          <Grid
            size={{ xs: 12 }}
            container
            ml={2}
            direction='column'
            alignItems='flex-start'
            justifyContent='center'
            sx={{ flexGrow: 2, width: '100%' }}
          >
            <Box sx={{ width: '100%' }}>
              <CheckboxTwc
                listData={{
                  id: 'signupTerms',
                  data: termsList
                }}
                renderLabel={item => (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      width: '100%',
                      position: 'relative'
                    }}
                  >
                    <Typography
                      variant='body1'
                      color={item.key === 'allAgree' ? 'primary.main' : 'text.primary'}
                      sx={{ flex: 1, minWidth: 0, pr: item.href ? 5 : 0 }}
                    >
                      {item.name}
                    </Typography>
                    {item.href && (
                      <Link
                        href={item.href}
                        underline='hover'
                        sx={{
                          position: 'absolute',
                          right: 0,
                          whiteSpace: 'nowrap'
                        }}
                      >
                        <Typography
                          variant='body1'
                          color='text.secondary'
                          sx={{ whiteSpace: 'nowrap', textDecoration: 'underline', '&:hover': { fontWeight: 'bold' } }}
                        >
                          보기
                        </Typography>
                      </Link>
                    )}
                  </Box>
                )}
              />
            </Box>

            <Grid size={{ xs: 12 }} container justifyContent='space-between' alignItems='center' sx={{ width: '100%' }}>
              <Typography variant='body1' color='text.secondary' sx={{ px: 1 }}>
                이미 클라우드게이트 계정이 있다면?{' '}
                <Link color='primary.main' underline='hover' href='/login'>
                  로그인
                </Link>
              </Typography>
              <Button
                type='button'
                variant='contained'
                color='primary'
                href='/signup/interest'
                sx={{
                  px: 5,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.2
                }}
              >
                <i className='tabler-check' style={{ fontSize: 18 }} />
                회원가입 완료
              </Button>
            </Grid>
          </Grid>
        </Grid>
      </AuthCardContent>
    </SignupAuthCard>
  )
}
