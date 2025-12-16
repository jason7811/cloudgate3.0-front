import ChannelRadioBox from '../../ChannelRadioBox'

const UseSettingView = ({ value, onChange }) => {
  const options = [
    { value: 'used', label: '사용' },
    { value: 'unused', label: '사용 안 함' }
  ]

  return (
    <ChannelRadioBox title='사용 설정' options={options} value={value} onChange={onChange} name='use-radio-group' />
  )
}

export default UseSettingView
