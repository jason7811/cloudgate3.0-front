'use client'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import { Typography } from '@mui/material'
import { useEffect, useMemo } from 'react'

import CustomTextField from '@/@core/components/mui/TextField'
import { KAKAO_COUNSEL_CONNECT_STATUS_COMMENT } from '../../const'
import { getCategoryNames } from '@/utils/formatters/categoryFormatters'

/**
 * 연동 완료 상태 뷰 컴포넌트
 */
const LinkedView = ({ channel, statusText, onUnlink }) => {
  // 표시 데이터는 channel 객체를 기준으로 사용합니다. 우선순위를 두지 않고 항상 channel을 읽습니다.

  // 카테고리 이름은 우선 채널이 제공하는 명시적 필드를 사용하고,
  // 없을 경우 기존의 getCategoryNames 결과를 폴백으로 사용합니다.
  const [_derivedCategory, _derivedSubCategory, _derivedDetailCategory] = useMemo(
    () => getCategoryNames(channel?.category, channel?.subCategory, channel?.detailCategory),
    [channel?.category, channel?.subCategory, channel?.detailCategory]
  )

  // dataJson 내부에 정보가 있는 경우 우선 사용하고, 없으면 최상위 필드로 폴백합니다.
  const majorCategoryName = channel?.dataJson?.majorCategoryName ?? channel?.majorCategoryName ?? _derivedCategory ?? ''
  const middleCategoryName =
    channel?.dataJson?.middleCategoryName ?? channel?.middleCategoryName ?? _derivedSubCategory ?? ''
  const subCategoryName = channel?.dataJson?.subCategoryName ?? channel?.subCategoryName ?? _derivedDetailCategory ?? ''

  useEffect(() => {
    // 디버그 로그: 필요 시 개발자 도구에서 확인
    console.log('LinkedView channel => ', channel)
  }, [channel])

  return (
    <Grid container spacing={4}>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='검색용 아이디'
          name='plusFriendId'
          placeholder='검색용 아이디(@UUID) 입력'
          value={channel?.dataJson?.plusFriendId ?? channel?.plusFriendId ?? ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='휴대폰 번호'
          name='phoneNumber'
          placeholder='발신 프로필로 등록된 번호 입력 (-제외)'
          value={channel?.dataJson?.phoneNumber ?? channel?.phoneNumber ?? ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='인증토큰'
          name='token'
          placeholder='인증토큰'
          type='password'
          value={channel?.dataJson?.token ?? channel?.token ?? ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12} container spacing={2} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}>
        <Grid size={4}>
          <CustomTextField
            fullWidth
            labelText='대분류'
            name='majorCategoryName'
            placeholder='대분류'
            value={majorCategoryName}
            InputProps={{
              readOnly: true
            }}
          />
        </Grid>
        <Grid size={4}>
          <CustomTextField
            fullWidth
            labelText='중분류'
            name='middleCategoryName'
            placeholder='중분류'
            value={middleCategoryName}
            InputProps={{
              readOnly: true
            }}
          />
        </Grid>
        <Grid size={4}>
          <CustomTextField
            fullWidth
            labelText='소분류'
            name='subCategoryName'
            placeholder='소분류'
            value={subCategoryName}
            InputProps={{
              readOnly: true
            }}
          />
        </Grid>
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='발신 프로필 키'
          name='senderKey'
          placeholder='상담톡 연동 시 자동으로 생성됩니다.'
          value={channel?.dataJson?.senderKey ?? channel?.senderKey ?? ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <Box sx={{ display: 'flex', gap: 2, width: '100%', alignItems: 'flex-end' }}>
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
          <Button
            variant='outlined'
            color='secondary'
            onClick={onUnlink}
            sx={{ whiteSpace: 'nowrap', height: 'fit-content' }}
          >
            연동 해지
          </Button>
        </Box>
        <Typography variant='InputLabel' color='error'>
          {KAKAO_COUNSEL_CONNECT_STATUS_COMMENT}
        </Typography>
      </Grid>
    </Grid>
  )
}

export default LinkedView
