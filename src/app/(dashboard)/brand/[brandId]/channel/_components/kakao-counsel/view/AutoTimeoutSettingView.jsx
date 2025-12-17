import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import CustomTextField from '@/@core/components/mui/TextField'
import { Typography } from '@mui/material'

/**
 * 연동 완료 상태 뷰 컴포넌트
 */
const AutoTimeoutSettingView = ({ channel, statusText, onUnlink }) => {
  // 각 카테고리 이름 가져오기 [대분류, 중분류, 소분류]
  return (
    <Grid container spacing={4}>
      <Grid size={12}>
        <CustomTextField
          fullWidth
          labelText='자동 종료 시간'
          name='autoTimeout'
          placeholder='자동 종료 시간'
          value={channel.autoTimeout || ''}
        />
      </Grid>
    </Grid>
  )
}

export default AutoTimeoutSettingView
