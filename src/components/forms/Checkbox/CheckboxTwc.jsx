// ** MUI Imports
import Checkbox from '@mui/material/Checkbox'
import FormLabel from '@mui/material/FormLabel'
import FormGroup from '@mui/material/FormGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import { useTheme } from '@mui/material/styles'
import FormControl from '@mui/material/FormControl'

// ** Hooks
import { useCheckboxTwc } from './hooks/useCheckboxTwc'

/**
 * CheckboxTwc - 커스텀 체크박스 UI 컴포넌트
 *
 * @param {object} listData - 체크박스 리스트 데이터 (id, label, data 배열 포함)
 * @param {string} value - 현재 선택된 값 (콤마로 구분된 문자열)
 * @param {boolean} isRow - 체크박스를 가로로 배치할지 여부
 * @param {string} setKey - 데이터에서 키로 사용할 필드명
 * @param {function} callbackData - 선택된 값 변경 시 호출되는 콜백 함수
 * @param {boolean} disabled - 전체 체크박스 비활성화 여부
 * @param {array} disabledList - 개별 체크박스 비활성화 id 배열
 * @param {function} renderLabel - 커스텀 레이블 렌더링 함수
 */
const CheckboxTwc = props => {
  const { listData, value, isRow, setKey, callbackData, disabled = false, disabledList = [], renderLabel, sx } = props

  // ** MUI 테마 사용
  const theme = useTheme()

  // ** Hooks
  const { handleChange, processCheckboxData } = useCheckboxTwc(value, listData, setKey, callbackData)

  return (
    <FormControl sx={{ mt: -1, mr: 4, width: '100%', ...sx }}>
      {/* 체크박스 그룹 레이블    ex) 클라우드게이트 연동*/}
      <FormLabel
        sx={{
          fontSize: theme.typography.body2.fontSize,
          color: `${theme.palette.text.primary} !important`
        }}
      >
        {listData.label}
      </FormLabel>

      {/* 체크박스 그룹 렌더링     ex) 연동, 미연동 체크박스*/}
      <FormGroup row={isRow}>
        {listData.data &&
          listData.data.map((data, index) => {
            const { key, name, checked, disabled: isDisabled } = processCheckboxData(data, disabled, disabledList)

            return (
              <FormControlLabel
                key={key || `checkbox-${index}`} // 고유 키 (fallback으로 인덱스 사용)
                label={renderLabel ? renderLabel(data) : name} // 체크박스 레이블 (커스텀 렌더링 또는 기본)
                control={
                  <Checkbox
                    name={key || `checkbox-${index}`} // 체크박스 이름
                    checked={checked} // 선택 여부
                    onChange={handleChange} // 변경 핸들러
                    disabled={isDisabled} // 비활성화 여부
                  />
                }
                sx={
                  renderLabel
                    ? {
                        width: '100%',
                        mr: 0,
                        position: 'relative',
                        '& .MuiFormControlLabel-label': {
                          width: 'calc(100% - 42px)',
                          marginLeft: '8px',
                          marginRight: 0
                        }
                      }
                    : {}
                }
              />
            )
          })}
      </FormGroup>
    </FormControl>
  )
}

export default CheckboxTwc
