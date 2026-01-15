'use client'

import ChannelRadioBox from '../../ChannelRadioBox'
import { USE_OPTIONS } from '../../const'

const UseSettingView = ({ value, onChange }) => {
  return (
    <ChannelRadioBox title='사용 설정' options={USE_OPTIONS} value={value} onChange={onChange} name='use-radio-group' />
  )
}

export default UseSettingView
