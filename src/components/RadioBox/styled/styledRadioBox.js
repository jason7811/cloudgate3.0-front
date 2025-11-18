import FormControlLabel from '@mui/material/FormControlLabel'
import { styled } from '@mui/material'

const StyledRadioBox = styled(
  // checked prop이 DOM으로 나가지 않게 필터링
  props => <FormControlLabel {...props} />,
  { shouldForwardProp: prop => prop !== 'checked' }
)(({ theme, checked }) => ({
  // 레이아웃
  display: 'flex',
  width: '100%', // 너비: 채우기
  height: '100%', // 같은 열의 RadioBox들과 높이 통일
  alignItems: 'flex-start', // caption이 있을 때를 위해 flex-start로 변경
  padding: 20, // 패딩: 20px
  borderRadius: 6, // 반경: 6px
  border: `1px solid ${checked ? theme.palette.primary.main : theme.palette.customColors.inputBorder}`, // 테두리: 1px
  gap: 10, // 텍스트-아이콘 간격: 10px
  boxSizing: 'border-box', // 테두리를 안으로 포함
  margin: 0, // 마진 제거
  marginInlineStart: 0, // FormControlLabel 기본 marginInlineStart 제거
  // 상태감
  transition: 'border-color .15s ease, box-shadow .15s ease, background-color .15s ease',

  // hover / focus
  '&:hover': {
    borderColor: checked ? theme.palette.primary.main : theme.palette.text.disabled
  },
  // Radio 컴포넌트의 기본 마진 제거 및 상단 정렬
  '& .MuiRadio-root': {
    margin: 0,
    padding: 0,
    alignSelf: 'flex-start', // 라벨 텍스트와 같은 x축선에서 시작하도록
    marginTop: '-1px' // Typography의 line-height 보정을 위해 약간 위로
  }
}))

export default StyledRadioBox
