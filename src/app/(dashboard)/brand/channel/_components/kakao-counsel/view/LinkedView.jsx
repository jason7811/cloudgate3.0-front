'use client'

import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

import { Typography } from '@mui/material'

import CustomTextField from '@/@core/components/mui/TextField'
import { KAKAO_COUNSEL_CONNECT_STATUS_COMMENT } from '../../const'
import { getCategoryNames } from '@/utils/formatters/categoryFormatters'

/**
 * 연동 완료 상태 뷰 컴포넌트
 */
const LinkedView = ({ channel, statusText, onUnlink }) => {
  // 각 카테고리 이름 가져오기 [대분류, 중분류, 소분류]
  const [categoryName, subCategoryName, detailCategoryName] = getCategoryNames(
    channel?.category,
    channel?.subCategory,
    channel?.detailCategory
  )

  return (
    <Grid container spacing={4}>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='검색용 아이디'
          name='kakaoCounselChannelId'
          placeholder='검색용 아이디(@UUID) 입력'
          value={channel.kakaoCounselChannelId || ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='휴대폰 번호'
          name='kakaoCounselChannelPhoneNumber'
          placeholder='발신 프로필로 등록된 번호 입력 (-제외)'
          value={channel.kakaoCounselChannelPhoneNumber || ''}
          InputProps={{
            readOnly: true
          }}
        />
      </Grid>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='인증토큰'
          name='authToken'
          placeholder='인증토큰'
          type='password'
          value={channel.authToken || ''}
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
            name='category'
            placeholder='대분류'
            value={categoryName}
            InputProps={{
              readOnly: true
            }}
          />
        </Grid>
        <Grid size={4}>
          <CustomTextField
            fullWidth
            labelText='중분류'
            name='subCategory'
            placeholder='중분류'
            value={subCategoryName}
            InputProps={{
              readOnly: true
            }}
          />
        </Grid>
        <Grid size={4}>
          <CustomTextField
            fullWidth
            labelText='소분류'
            name='detailCategory'
            placeholder='소분류'
            value={detailCategoryName}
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
          name='kakaoCounselChannelProfileKey'
          placeholder='상담톡 연동 시 자동으로 생성됩니다.'
          value={channel.kakaoCounselChannelProfileKey || ''}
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
