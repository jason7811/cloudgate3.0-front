'use client'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import { Controller, useWatch } from 'react-hook-form'

import CustomTextField from '@/@core/components/mui/TextField'
import { CategorySelect } from '@components/forms/CategorySelector'

/**
 * 연동 전 상태 뷰 컴포넌트
 */
const UnlinkedView = ({
  control,
  errors,
  category,
  subCategory,
  minorCategory,
  filteredCategoryOptionsData,
  handleCategoryChange,
  setValue,
  categoryManagement,
  isLinkEnabled,
  statusText,
  isValidKakaoAccount,
  onTokenSend,
  onSubmit
}) => {
  // react-hook-form을 통해 입력값을 관찰하여 '인증토큰 발송' 버튼 활성 여부 결정
  const kakaoCounselChannelId = useWatch({ control, name: 'kakaoCounselChannelId' }) || ''
  const kakaoCounselChannelPhoneNumber = useWatch({ control, name: 'kakaoCounselChannelPhoneNumber' }) || ''
  const areInputsFilled = Boolean(kakaoCounselChannelId && kakaoCounselChannelPhoneNumber)
  return (
    <Grid container spacing={4} component='form' id='kakao-counsel-form' onSubmit={onSubmit}>
      <Grid size={12}>
        <Controller
          name='kakaoCounselChannelId'
          control={control}
          render={({ field }) => (
            <CustomTextField
              {...field}
              fullWidth
              required
              labelText='검색용 아이디'
              placeholder='검색용 아이디(@UUID) 입력'
              value={field.value || ''}
              error={Boolean(errors.kakaoCounselChannelId)}
              helperText={errors.kakaoCounselChannelId?.message || ''}
            />
          )}
        />
      </Grid>
      <Grid size={12}>
        <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
          <Controller
            name='kakaoCounselChannelPhoneNumber'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                required
                labelText='휴대폰 번호'
                placeholder='발신 프로필로 등록된 번호 입력 (-제외)'
                value={field.value || ''}
                error={Boolean(errors.kakaoCounselChannelPhoneNumber)}
                helperText={errors.kakaoCounselChannelPhoneNumber?.message || ''}
              />
            )}
          />
          <Button
            variant='outlined'
            color='secondary'
            // 입력값이 모두 채워진 경우 버튼 활성화
            disabled={!areInputsFilled}
            onClick={onTokenSend}
            sx={{ whiteSpace: 'nowrap', height: 'fit-content', alignSelf: 'flex-end' }}
          >
            인증토큰 발송
          </Button>
        </Box>
      </Grid>
      {isValidKakaoAccount && (
        <Grid size={12}>
          <Controller
            name='kakaoToken'
            control={control}
            render={({ field }) => (
              <CustomTextField
                {...field}
                fullWidth
                required
                labelText='인증토큰'
                placeholder='휴대폰 번호로 발송된 인증토큰 입력'
                value={field.value || ''}
                error={Boolean(errors.kakaoToken)}
                helperText={errors.kakaoToken?.message || ''}
              />
            )}
          />
        </Grid>
      )}

      <Grid size={12}>
        <CategorySelect
          spacing={2}
          selectLabel='카테고리'
          selectLabelMode='kakaoCounsel'
          control={control}
          categoryOptionsData={filteredCategoryOptionsData}
          category={category}
          subCategory={subCategory}
          minorCategory={minorCategory}
          handleCategoryChange={handleCategoryChange}
          setValue={setValue}
          allowNewCategory={false}
          showAddForm={false}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='발신 프로필 키'
          name='kakaoCounselChannelProfileKey'
          placeholder='상담톡 연동 시 자동으로 생성됩니다.'
          value=''
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='연동 상태'
          name='kakaoCounselChannelStatus'
          placeholder='연동 상태'
          value={statusText}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
    </Grid>
  )
}

export default UnlinkedView
