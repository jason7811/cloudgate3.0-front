import { useRadioGroup } from '@mui/material/RadioGroup'
import Typography from '@mui/material/Typography'
import StyledRadioBox from './styled/styledRadioBox'

export default function MyFormControlLabel(props) {
  const radioGroup = useRadioGroup()

  let checked = false

  if (radioGroup) {
    checked = radioGroup.value === props.value
  }

  const { label, caption, ...otherProps } = props

  // label이 문자열인 경우 Typography로 감싸서 전달
  const labelComponent =
    typeof label === 'string' ? (
      <Typography variant='body1' color='text.primary' sx={{ fontWeight: 500, mb: 1.5 }}>
        {label}
      </Typography>
    ) : (
      label
    )

  // label과 caption을 함께 포함한 컴포넌트
  const labelWithCaption = (
    <div>
      {labelComponent}
      {caption && (
        <Typography
          variant='body2'
          color='text.subtitle'
          component='span'
          sx={{ display: 'block', whiteSpace: 'pre-line' }}
        >
          {caption}
        </Typography>
      )}
    </div>
  )

  return <StyledRadioBox checked={checked} label={labelWithCaption} {...otherProps} />
}
