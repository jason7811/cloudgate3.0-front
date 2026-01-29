import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

//* 상태 메시지 타입
export const STATUS_MESSAGE_TYPES = {
  CONSULT_START: 'CONSULT_START', // 상담 시작
  CONSULT_HOLD: 'CONSULT_HOLD', // 상담 보류
  CONSULT_RESUME: 'CONSULT_RESUME', // 상담 재개
  CONSULT_ASSIGN: 'CONSULT_ASSIGN', // 상담 배정
  CONSULT_TRANSFER: 'CONSULT_TRANSFER', // 상담 이관
  AUTO_END_5MIN: 'AUTO_END_5MIN', // 5분 후 자동 종료
  AUTO_END_3MIN: 'AUTO_END_3MIN', // 3분 후 자동 종료
  CONSULT_END: 'CONSULT_END' // 상담 종료
}

/**
 * 날짜를 yyyy년 mm월 dd일 형식으로 변환
 * @param {string} [date] - yyyy-mm-dd 형식의 날짜
 * @returns {string} yyyy년 mm월 dd일 형식의 날짜 문자열
 */
const formatDate = date => {
  if (!date) return ''

  // yyyy-mm-dd 형식 파싱
  const parts = date.split('-')
  if (parts.length !== 3) return date

  const year = parts[0]
  const month = parts[1]
  const day = parts[2]

  // 앞의 0 제거 (예: 01 -> 1)
  const monthNum = parseInt(month, 10)
  const dayNum = parseInt(day, 10)

  return `${year}년 ${monthNum}월 ${dayNum}일`
}

/**
 * @param {Object} props
 * @param {StatusMessageType} props.type - 상태 메시지 타입
 * @param {string} [props.agentName] - 상담사/담당자 이름 (상담 시작, 보류, 배정, 이관 등)
 * @param {string} [props.fromName] - 배정/이관 주체 이름
 * @param {string} [props.toName] - 배정/이관 대상 이름
 * @param {string} [props.customerName] - 상담 종료 시 고객 이름
 * @param {string} [props.date] - yyyy-mm-dd
 */
const StatusMessage = ({ type, agentName, fromName, toName, customerName, date }) => {
  const formattedDate = formatDate(date)

  const renderContent = () => {
    switch (type) {
      case STATUS_MESSAGE_TYPES.CONSULT_START:
        return (
          <>
            <Typography variant='body2Medium' color='text.main'>
              상담 시작 {agentName ? `(${agentName})` : ' '}
              <Typography component='span' variant='body2' color='text.subtitle'>
                {formattedDate ? ` ${formattedDate}` : ''}
              </Typography>
            </Typography>
          </>
        )
      case STATUS_MESSAGE_TYPES.CONSULT_HOLD:
        return (
          <>
            <Typography variant='body2Medium' color='text.main'>
              {agentName ? `${agentName} 상담사가 상담을 보류했습니다.` : '상담을 보류했습니다.'}
            </Typography>
            {formattedDate && (
              <Typography variant='body2' color='text.subtitle'>
                {formattedDate}
              </Typography>
            )}
          </>
        )
      case STATUS_MESSAGE_TYPES.CONSULT_RESUME:
        return (
          <>
            <Typography variant='body2Medium' color='text.main'>
              보류 중인 상담이 다시 시작되었습니다.
            </Typography>
            {formattedDate && (
              <Typography variant='body2' color='text.subtitle'>
                {formattedDate}
              </Typography>
            )}
          </>
        )
      case STATUS_MESSAGE_TYPES.CONSULT_ASSIGN:
        return fromName && toName ? (
          <Typography variant='body2' color='text.main' component='span'>
            <Typography component='span' variant='body2Medium' color='text.main'>
              {fromName}
            </Typography>
            님이{' '}
            <Typography component='span' variant='body2Medium' color='text.main'>
              {toName}
            </Typography>
            에게 배정했습니다.
          </Typography>
        ) : (
          <Typography variant='body2' color='text.main'>
            상담이 배정되었습니다.
          </Typography>
        )
      case STATUS_MESSAGE_TYPES.CONSULT_TRANSFER:
        return (
          <Typography variant='body2Medium' color='text.main'>
            {fromName && toName ? (
              <Typography variant='body2' color='text.main' component='span'>
                <Typography component='span' variant='body2Medium' color='text.main'>
                  {fromName}
                </Typography>
                님이{' '}
                <Typography component='span' variant='body2Medium' color='text.main'>
                  {toName}
                </Typography>
                에게 이관했습니다.
              </Typography>
            ) : (
              <Typography variant='body2' color='text.main'>
                상담이 이관되었습니다.
              </Typography>
            )}
          </Typography>
        )
      case STATUS_MESSAGE_TYPES.AUTO_END_5MIN:
        return (
          <>
            <Typography variant='body2Medium' color='text.main'>
              앞으로 5분 동안 입력이 없는 경우 상담이 자동 종료됩니다.
            </Typography>
            <Typography variant='body2' color='text.subtitle'>
              추가로 궁금한 사항을 남겨주시면 안내드리겠습니다.
            </Typography>
          </>
        )
      case STATUS_MESSAGE_TYPES.AUTO_END_3MIN:
        return (
          <Typography variant='body2Medium' color='text.main'>
            앞으로 3분 후 상담이 자동 종료됩니다.
          </Typography>
        )
      case STATUS_MESSAGE_TYPES.CONSULT_END:
        return (
          <Typography variant='body2Medium' color='text.main'>
            상담 종료 {customerName ? `(${customerName})` : ''}{' '}
            <Typography component='span' variant='body2' color='text.subtitle'>
              {formattedDate ? formattedDate : ''}
            </Typography>
          </Typography>
        )
      default:
        return (
          <Typography variant='body1Medium' color='text.main'>
            undefined
          </Typography>
        )
    }
  }

  // 타입별 스타일 차이 (필요 시 배경색/아이콘 등 확장)
  const getBoxSx = () => {
    const base = {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      borderRadius: '6px',
      px: 2,
      py: 1.5
    }
    switch (type) {
      case STATUS_MESSAGE_TYPES.CONSULT_END:
      case STATUS_MESSAGE_TYPES.AUTO_END_3MIN:
      case STATUS_MESSAGE_TYPES.AUTO_END_5MIN:
      case STATUS_MESSAGE_TYPES.CONSULT_HOLD:
      case STATUS_MESSAGE_TYPES.CONSULT_START:
      case STATUS_MESSAGE_TYPES.CONSULT_RESUME:
      case STATUS_MESSAGE_TYPES.CONSULT_ASSIGN:
      case STATUS_MESSAGE_TYPES.CONSULT_TRANSFER:
      default:
        return { ...base, backgroundColor: 'secondary.lightOpacity' }
    }
  }

  return <Box sx={getBoxSx()}>{renderContent()}</Box>
}

export default StatusMessage
