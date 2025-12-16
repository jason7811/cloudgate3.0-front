'use client'
import { useId } from 'react'
import { Box } from '@mui/material'
import Grid from '@mui/material/Grid2'
import RadioBox from '@components/RadioBox/RadioBox'
import { Radio, RadioGroup } from '@mui/material'
import Typography from '@mui/material/Typography'

/**
 * ChannelRadioBox - 라디오 버튼 그룹 컴포넌트
 *
 * @param {string} title - 제목 (optional)
 * @param {Array} options - 라디오 옵션 배열 [{ value, label, caption? }]
 * @param {string} value - 현재 선택된 값
 * @param {function} onChange - 변경 핸들러 (event) => void
 * @param {boolean} disabled - 전체 비활성화 여부 (optional)
 * @param {string} name - RadioGroup의 name (optional)
 */
const ChannelRadioBox = ({ title, options = [], value, onChange, disabled = false, name }) => {
  const generatedId = useId()
  const radioGroupName = name || generatedId

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {title && (
        <div>
          <Typography variant='h6' color={disabled ? 'text.disabled' : 'text.primary'}>
            {title}
          </Typography>
        </div>
      )}
      <RadioGroup
        name={radioGroupName}
        value={value || ''}
        onChange={onChange}
        sx={{ display: 'block' }}
        disabled={disabled}
      >
        <Grid container columnSpacing={'24px'}>
          {options.map((option, index) => (
            <Grid
              key={option.value || index}
              size={{ xs: 12, md: 6 }}
              sx={{ display: 'flex', flexDirection: 'column' }}
            >
              <RadioBox
                value={option.value}
                label={option.label}
                caption={option.caption}
                control={<Radio disabled={disabled} />}
              />
            </Grid>
          ))}
        </Grid>
      </RadioGroup>
    </Box>
  )
}

export default ChannelRadioBox
