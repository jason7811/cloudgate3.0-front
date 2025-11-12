import { useRadioGroup } from '@mui/material/RadioGroup'
import StyledRadioBox from './styled/styledRadioBox'

export default function MyFormControlLabel(props) {
  const radioGroup = useRadioGroup()

  let checked = false

  if (radioGroup) {
    checked = radioGroup.value === props.value
  }

  return <StyledRadioBox checked={checked} {...props} />
}
