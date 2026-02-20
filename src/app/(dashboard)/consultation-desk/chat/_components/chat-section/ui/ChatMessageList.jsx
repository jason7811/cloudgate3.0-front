import { useMemo, memo } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Divider from '@mui/material/Divider'
import StatusMessage, { STATUS_MESSAGE_TYPES } from './StatusMessage'
import { formatDate, getChannelIcon, parseMessageContent } from '../../shared'
import { Button, IconButton } from '@mui/material'

// messageType = {CONNECT, HOLD, END, TAKE_OVER, AUTO_CLOSE} => alertBar (START는 제외)
const ALERTBAR_MESSAGE_TYPES = new Set(['CONNECT', 'HOLD', 'END', 'TAKE_OVER', 'AUTO_CLOSE'])

/**
 * 날짜 문자열을 HH:MM AM/PM 형식으로 변환
 * @param {string} dateStr - yyyy-MM-dd HH:mm:ss 형식
 * @returns {string} HH:MM AM/PM 형식
 */
const formatTime = dateStr => {
  if (!dateStr) return ''

  try {
    // Safari 호환: yyyy/MM/dd HH:mm:ss 형태로 변환
    const date = new Date(dateStr.replace(/-/g, '/'))
    const hours = date.getHours()
    const minutes = date.getMinutes()

    const period = hours >= 12 ? 'PM' : 'AM'
    const displayHours = hours % 12 || 12
    const displayMinutes = minutes.toString().padStart(2, '0')

    return `${displayHours}:${displayMinutes} ${period}`
  } catch (error) {
    return ''
  }
}

/**
 * 날짜 문자열에서 날짜 부분만 추출 (yyyy-MM-dd)
 * @param {string} dateStr - yyyy-MM-dd HH:mm:ss 형식
 * @returns {string} yyyy-MM-dd 형식
 */
const extractDate = dateStr => {
  if (!dateStr) return ''
  return dateStr.split(' ')[0] || ''
}

/** content 파싱은 shared parseMessageContent 사용 */
const parseContent = parseMessageContent

/**
 * 텍스트를 금지어 기준으로 분할 (금지어 구간은 isBanWord: true)
 * 예: text="안녕 금칙어 예시", banWords=["금칙어"] → [{text:"안녕 ", isBanWord:false}, {text:"금칙어", isBanWord:true}, {text:" 예시", isBanWord:false}]
 * @param {string} text - 원문
 * @param {string[]} banWords - 금지어 목록
 * @returns {{ text: string, isBanWord: boolean }[]}
 */
const splitTextByBanWords = (text, banWords = []) => {
  if (!text || !banWords.length) return [{ text: text || '', isBanWord: false }]

  const segments = []
  let remaining = text
  // 긴 금지어부터 매칭하기 위해 길이 내림차순 정렬 (예: "금칙어예시"가 "금칙어"보다 먼저 매칭되도록)
  const sortedBanWords = [...banWords].filter(Boolean).sort((a, b) => b.length - a.length)

  while (remaining.length > 0) {
    let found = false
    // 현재 남은 문자열의 "맨 앞"이 어떤 금지어로 시작하는지 확인
    for (const word of sortedBanWords) {
      if (remaining.startsWith(word)) {
        segments.push({ text: word, isBanWord: true })
        remaining = remaining.slice(word.length)
        found = true
        break
      }
    }
    if (!found) {
      // 맨 앞에 금지어가 없으면, 남은 문자열 안에서 가장 먼저 등장하는 금지어 위치 찾기
      const nextBanIndex = sortedBanWords.reduce((idx, word) => {
        const i = remaining.indexOf(word)
        return i >= 0 && (idx < 0 || i < idx) ? i : idx
      }, -1)
      if (nextBanIndex < 0) {
        // 금지어가 더 이상 없으면 나머지 전부를 일반 구간으로 넣고 종료
        segments.push({ text: remaining, isBanWord: false })
        break
      }
      // nextBanIndex 앞까지는 일반 텍스트, 그 다음부터는 다음 루프에서 금지어로 처리
      segments.push({ text: remaining.slice(0, nextBanIndex), isBanWord: false })
      remaining = remaining.slice(nextBanIndex)
    }
  }

  return segments.length ? segments : [{ text, isBanWord: false }]
}

/**
 * 텍스트에 금칙어가 하나라도 포함되어 있는지 여부
 * @param {string} text - 원문
 * @param {string[]} banWords - 금지어 목록
 * @returns {boolean}
 */
const textContainsBanWord = (text, banWords = []) => {
  if (!text || !banWords?.length) return false
  const normalized = String(text)
  return banWords.some(word => word && normalized.includes(word))
}

/**
 * CONNECT/HOLD/END/TAKE_OVER/AUTO_CLOSE 메시지를 StatusMessage props로 변환
 */
const mapAlertBarMessageToStatus = message => {
  const c = parseContent(message.content)
  const text = c?.text ?? ''
  const dateOnly = extractDate(message.createDate)
  const senderName = message.senderName

  switch (message.messageType) {
    case 'CONNECT':
      return {
        type: STATUS_MESSAGE_TYPES.CONSULT_START,
        agentName: senderName !== '시스템' ? senderName : undefined,
        date: dateOnly
      }
    case 'HOLD':
      // HOLD 타입 중 보류 / 재시작 구분
      if (text.includes('다시 시작')) return { type: STATUS_MESSAGE_TYPES.CONSULT_RESUME, date: dateOnly }
      return {
        type: STATUS_MESSAGE_TYPES.CONSULT_HOLD,
        agentName:
          (text.match(/(.+?)\s*상담사가 상담을 보류했습니다/) || [])[1] ||
          (senderName !== '시스템' ? senderName : undefined),
        date: dateOnly
      }
    case 'END':
      return {
        type: STATUS_MESSAGE_TYPES.CONSULT_END,
        customerName: senderName !== '시스템' ? senderName : undefined,
        date: dateOnly
      }
    case 'TAKE_OVER': {
      const stripBold = s => (typeof s === 'string' ? s.replace(/<\/?b>/gi, '').trim() : '')
      let fromName
      let toName
      let isAssign = false // 배정(true) vs 이관(false)
      if (message.content) {
        try {
          const parsed = typeof message.content === 'string' ? JSON.parse(message.content) : message.content
          if (parsed && typeof parsed === 'object') {
            fromName = stripBold(parsed.fromName ?? parsed.from_name ?? '')
            toName = stripBold(parsed.toName ?? parsed.to_name ?? '')
          }
        } catch {
          // ignore
        }
        const textWithoutB = (text || '').replace(/<\/?b>/gi, '')
        // content에 fromName/toName 없으면 텍스트에서 추출: "OO님이 OO에게 배정했습니다." / "OO님이 OO에게 이관했습니다."
        if ((!fromName || !toName) && textWithoutB) {
          const assignMatch = textWithoutB.match(/(.+?)님이\s*(.+?)에게\s*배정했습니다/)
          const transferMatch = textWithoutB.match(/(.+?)님이\s*(.+?)에게\s*이관했습니다/)
          if (assignMatch) {
            isAssign = true
            fromName = fromName || assignMatch[1].trim()
            toName = toName || assignMatch[2].trim()
          } else if (transferMatch) {
            fromName = fromName || transferMatch[1].trim()
            toName = toName || transferMatch[2].trim()
          }
        } else if (textWithoutB.includes('배정했습니다')) {
          isAssign = true
        }
      }
      return {
        type: isAssign ? STATUS_MESSAGE_TYPES.CONSULT_ASSIGN : STATUS_MESSAGE_TYPES.CONSULT_TRANSFER,
        fromName: fromName || undefined,
        toName: toName || undefined,
        date: dateOnly
      }
    }
    case 'AUTO_CLOSE':
      return text.includes('3분')
        ? { type: STATUS_MESSAGE_TYPES.AUTO_END_3MIN }
        : { type: STATUS_MESSAGE_TYPES.AUTO_END_5MIN }
    default:
      return null
  }
}

/**
 * USER TEXT 메시지 중 금칙어가 포함된 경우용 버블: 금지어만 배경색과 동일한 글자색으로 표시 (드래그 시 확인 가능)
 */
const BanWordBubble = ({ message, timeStr, banWords = [] }) => {
  const content = useMemo(() => parseContent(message.content), [message.content])
  const text = content?.text ?? ''
  const segments = useMemo(() => splitTextByBanWords(text, banWords), [text, banWords])
  const bubbleBg = 'background.paper'

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', maxWidth: '70%', width: '100%' }}>
      <Box
        sx={{
          backgroundColor: bubbleBg,
          borderRadius: '6px',
          borderTopLeftRadius: 0,
          px: 2,
          py: 1.5,
          maxWidth: '70%'
        }}
      >
        <Typography
          component='span'
          variant='body1Medium'
          sx={{
            color: 'text.primary',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            userSelect: 'text'
          }}
        >
          {segments.map((seg, i) =>
            seg.isBanWord ? (
              <Typography
                component='span'
                key={`${i}-${seg.text}`}
                variant='body1Medium'
                sx={{
                  color: bubbleBg,
                  backgroundColor: 'transparent',
                  userSelect: 'text',
                  borderBottom: '1px solid',
                  borderBottomColor: 'divider'
                }}
              >
                {seg.text}
              </Typography>
            ) : (
              <span key={`${i}-${seg.text}`}>{seg.text}</span>
            )
          )}
        </Typography>
      </Box>
      {timeStr && (
        <Typography variant='body2' color='text.subtitle' sx={{ mt: 0.5, mx: 1 }}>
          {timeStr}
        </Typography>
      )}
    </Box>
  )
}

/**
 * 3단계(content 내부 타입) 처리: text/photo/video/combination/file
 */
//* 채팅 말풍선 UI 컴포넌트
const MessageBubble = ({ message, isLeft, timeStr, isFaqSearchMode = false, onFaqMessageSelect }) => {
  const content = useMemo(() => parseContent(message.content), [message.content])

  const bubbleBg = isLeft ? 'background.paper' : 'secondary.dark'
  const bubbleTextColor = isLeft ? 'text.primary' : 'text.white'

  //* 텍스트 렌더링
  const renderText = text => (
    <Typography variant='body2' sx={{ color: bubbleTextColor, whiteSpace: 'pre-wrap' }}>
      {text}
    </Typography>
  )

  //* 시간 렌더링
  const renderTimeRow = () => {
    if (!timeStr) return null
    return isLeft ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
        <Typography variant='mini' color='text.subtitle'>
          {timeStr}
        </Typography>
      </Box>
    ) : (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '6px', justifyContent: 'flex-end' }}>
        <Typography variant='mini' color='text.subtitle'>
          {timeStr}
        </Typography>
      </Box>
    )
  }

  //* 말풍선 컨테이너 컴포넌트: sender에 따른 좌측/우측 정렬, 시간 렌더링. contentWidth 지정 시 말풍선 가로를 해당 값으로 고정(이미지/동영상용)
  // 말풍선(children)과 FAQ 검색 버튼을 가로로 배치. FAQ 모드가 아닐 때는 버튼만 비표시하여 레이아웃 동일 유지
  const Container = ({ children, contentWidth }) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isLeft ? 'flex-start' : 'flex-end',
        width: '100%',
        gap: '4px'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: '8px',
          width: '100%',
          minWidth: 0,
          justifyContent: 'flex-start',
          ...(isLeft ? { flexDirection: 'row' } : { flexDirection: 'row-reverse' })
        }}
      >
        <Box
          sx={{
            backgroundColor: bubbleBg,
            borderRadius: '6px',
            ...(isLeft ? { borderTopLeftRadius: 0 } : { borderTopRightRadius: 0 }),
            py: '10px',
            maxWidth: contentWidth != null ? contentWidth : '70%',
            ...(contentWidth != null ? { width: contentWidth, minWidth: 0, px: 0 } : { px: '16px' })
          }}
        >
          {children}
        </Box>
        {isFaqSearchMode && (
          <IconButton
            onClick={() => onFaqMessageSelect?.(message)}
            aria-label='이 메시지로 FAQ 검색'
            sx={{
              color: 'primary.main',
              width: '34px',
              height: '34px',
              backgroundColor: 'background.paper',
              '&:hover': { backgroundColor: 'primary.lighterOpacity' }
            }}
          >
            <i className='tabler-search' style={{ fontSize: '18px', color: 'primary.main' }} />
          </IconButton>
        )}
      </Box>
      {renderTimeRow()}
    </Box>
  )

  // 지원하지 않는 타입
  const renderUnsupported = () => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isLeft ? 'flex-start' : 'flex-end',
        width: '100%',
        gap: '4px'
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          gap: 2,
          maxWidth: '70%'
        }}
      >
        <Box
          sx={{
            backgroundColor: bubbleBg,
            borderRadius: '6px',
            ...(isLeft ? { borderTopLeftRadius: 0 } : { borderTopRightRadius: 0 }),
            px: '16px',
            py: '10px'
          }}
        >
          <Typography variant='body2' sx={{ color: bubbleTextColor }}>
            미리보기가 지원되지 않는 파일 형식입니다.
          </Typography>
        </Box>
        <IconButton
          sx={{
            backgroundColor: 'background.paper',
            flexShrink: 0,
            color: 'primary.main',
            '& i': { fontSize: '18px' }
          }}
          onClick={() => {
            console.log('messageType: ', message.messageType)
          }}
        >
          <i className='tabler-download' />
        </IconButton>
      </Box>
      {renderTimeRow()}
    </Box>
  )

  //* 메시지 타입에 따른 렌더링
  switch (message.messageType) {
    case 'TEXT': {
      return <Container>{renderText(content?.text || '')}</Container>
    }
    case 'PHOTO': {
      // content: JSON 문자열. 배열 형태 "[{ shortUrl, url }]" 또는 객체 가능
      let url = content?.url || content?.fileUrl || content?.path
      if (!url && message.content) {
        try {
          const parsed = JSON.parse(message.content)
          const first = Array.isArray(parsed) ? parsed[0] : parsed
          if (first && typeof first === 'object') {
            url = first.url || first.shortUrl || first.fileUrl || first.path
          }
        } catch {
          // ignore
        }
      }
      const photoBubbleWidth = 220
      return (
        <Container>
          {url ? (
            <>
              <Box
                component='img'
                src={url}
                alt='photo'
                sx={{ width: 220, maxWidth: '100%', borderRadius: '10px', display: 'block' }}
              />
              <Typography
                variant='body2'
                sx={{
                  color: bubbleTextColor,
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  mt: '10px',
                  width: '100%',
                  maxWidth: photoBubbleWidth,
                  boxSizing: 'border-box'
                }}
              >
                {url}
              </Typography>
            </>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i
                className='tabler-photo'
                style={{
                  fontSize: '18px',
                  color: isLeft ? 'var(--mui-palette-text-secondary)' : 'white'
                }}
              />
              <Typography variant='body2' sx={{ color: bubbleTextColor }}>
                이미지
              </Typography>
            </Box>
          )}
        </Container>
      )
    }
    case 'VIDEO': {
      // content: PHOTO와 동일하게 JSON 문자열 또는 객체에서 url 추출
      let url = content?.url || content?.fileUrl || content?.path
      if (!url && message.content) {
        try {
          const parsed = JSON.parse(message.content)
          const first = Array.isArray(parsed) ? parsed[0] : parsed
          if (first && typeof first === 'object') {
            url = first.url || first.shortUrl || first.fileUrl || first.path
          }
        } catch {
          // ignore
        }
      }
      const videoBubbleWidth = 300
      return (
        <Container>
          {url ? (
            <>
              <Box
                sx={{
                  width: 300,
                  maxWidth: '100%',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  backgroundColor: '#000'
                }}
              >
                <video
                  src={url}
                  controls
                  playsInline
                  preload='metadata'
                  style={{
                    width: '100%',
                    display: 'block',
                    verticalAlign: 'middle',
                    maxHeight: 400
                  }}
                >
                  해당 브라우저에서 동영상을 재생할 수 없습니다.
                </video>
              </Box>
              <Typography
                variant='body2'
                sx={{
                  color: bubbleTextColor,
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  mt: '10px',
                  width: '100%',
                  maxWidth: videoBubbleWidth,
                  boxSizing: 'border-box'
                }}
              >
                {url}
              </Typography>
            </>
          ) : (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <i
                className='tabler-video'
                style={{
                  fontSize: '18px',
                  color: isLeft ? 'var(--mui-palette-text-secondary)' : 'white'
                }}
              />
              <Typography variant='body2' sx={{ color: bubbleTextColor }}>
                동영상
              </Typography>
            </Box>
          )}
        </Container>
      )
    }
    case 'FILE': {
      const fileName = content?.fileName || content?.name || content?.text || '첨부파일'
      const url = content?.url || content?.fileUrl || content?.path
      return (
        <Container>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <i
              className='tabler-paperclip'
              style={{
                fontSize: '18px',
                color: isLeft ? 'var(--mui-palette-text-secondary)' : 'white'
              }}
            />
            <Typography variant='body2' sx={{ color: bubbleTextColor, wordBreak: 'break-word' }}>
              {fileName}
            </Typography>
          </Box>
          {url ? (
            <>
              <Divider sx={{ my: 1, borderColor: isLeft ? 'grey.300' : 'rgba(255,255,255,0.2)' }} />
              <Typography variant='body2' sx={{ color: bubbleTextColor, wordBreak: 'break-word' }}>
                {url}
              </Typography>
            </>
          ) : null}
        </Container>
      )
    }

    case 'COMBINATION': {
      const combinationText = content?.text ?? ''
      const combinationButtons = content?.buttons ?? []
      if (combinationButtons.length === 0) {
        return <Container>{renderText(combinationText)}</Container>
      }
      return (
        <Container>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            {combinationText && (
              <Typography variant='body2' sx={{ color: bubbleTextColor, whiteSpace: 'pre-wrap' }}>
                {combinationText}
              </Typography>
            )}
            <div className='flex flex-col w-full gap-2'>
              {combinationButtons.map((btn, idx) => (
                <Button
                  key={idx}
                  variant='contained'
                  size='small'
                  sx={{
                    width: '100%',
                    backgroundColor: 'white !important',
                    '&:hover': { backgroundColor: 'grey.100 !important' },
                    boxShadow: 'none !important',
                    px: '12px'
                  }}
                >
                  <Box component='span' sx={{ color: 'text.primary' }}>
                    {btn.data ?? ''}
                  </Box>
                </Button>
              ))}
            </div>
          </Box>
        </Container>
      )
    }
    // 추후 구현
    case 'AUDIO':
    case 'SCENARIO':
    case 'SURVEY':
    case 'FAQ':
      return renderUnsupported()
    default:
      // 기본 fallback: text가 있으면 text로
      if (content?.text) return <Container>{renderText(content.text)}</Container>
      return renderUnsupported()
  }
}

/**
 * 상담사/시스템 아바타
 * - 시스템: himart_icon.svg
 * - 상담사: 지점 이미지 있으면 이미지, 없으면 지점명 앞글자
 * - 소켓 메시지는 brandName이 없을 수 있으므로 brandInfo로 보정
 * - memo로 메모이제이션하여 동일한 브랜드 아이콘 재렌더링 방지
 */
const AgentAvatar = memo(
  ({ message, brandInfo }) => {
    const isSystem = message.senderType === 'SYSTEM'
    const brandName = message.brandName ?? brandInfo?.name ?? ''
    const brandImage = message.brandImage ?? message.brandImageUrl ?? brandInfo?.brandIcon

    // 시스템 아바타
    if (isSystem) {
      return (
        <Avatar
          src='/images/icon/himart_icon.svg'
          alt='시스템'
          sx={{
            width: '38px',
            height: '38px',
            bgcolor: 'grey.100',
            '& img': {
              objectFit: 'cover'
            }
          }}
        />
      )
    }

    // 지점 아바타 (이미지가 있는 경우)
    if (brandImage) {
      return (
        <Avatar
          src={brandImage}
          alt={brandName || '지점'}
          sx={{
            width: 38,
            height: 38,
            bgcolor: 'chat.bg',
            '& img': {
              width: '100%',
              height: '100%',
              objectFit: 'cover'
            }
          }}
        />
      )
    }

    const initial = brandName
      ? String(brandName).trim().charAt(0).toUpperCase()
      : (message.senderName?.charAt(0) ?? '?')
    // 지점 아바타 (이미지가 없는 경우: 지점명 첫 글자)
    return (
      <Avatar
        sx={{
          width: '38px',
          height: '38px',
          bgcolor: 'customColors.chatBg',
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Typography variant='subtitle2' color='text.primary'>
          {initial}
        </Typography>
      </Avatar>
    )
  },
  (prevProps, nextProps) => {
    // 메모이제이션 비교 함수: brandImage와 senderType이 동일하면 재렌더링 방지
    const prevBrandImage =
      prevProps.message.brandImage ?? prevProps.message.brandImageUrl ?? prevProps.brandInfo?.brandIcon
    const nextBrandImage =
      nextProps.message.brandImage ?? nextProps.message.brandImageUrl ?? nextProps.brandInfo?.brandIcon

    return (
      prevProps.message.senderType === nextProps.message.senderType &&
      prevBrandImage === nextBrandImage &&
      prevProps.message.brandName === nextProps.message.brandName &&
      prevProps.brandInfo?.name === nextProps.brandInfo?.name
    )
  }
)

/**
 * 메시지에서 표시용 채널명 반환 (소켓 메시지는 channelName 없을 수 있음 → channelType·fallback 사용)
 */
function getEffectiveChannelForMessage(message, fallbackChannelName) {
  return message.channelName ?? message.channelType ?? fallbackChannelName ?? ''
}

/**
 * 일반 채팅 메시지 렌더링 (아바타 + 말풍선)
 * - memo로 메모이제이션하여 불필요한 재렌더링 방지
 */
const RegularChatMessage = memo(
  ({ message, timeStr, brandInfo, fallbackChannelName = '', isFaqSearchMode = false, onFaqMessageSelect }) => {
    const isUser = message.senderType === 'USER'
    const isLeft = isUser

    // 채널 아이콘: 메시지에 channelName 없으면 방의 채널(fallbackChannelName) 사용 (NEW_CHAT_MESSAGE 대응)
    const effectiveChannel = getEffectiveChannelForMessage(message, fallbackChannelName)
    const channelIconUrl = useMemo(() => getChannelIcon(effectiveChannel), [effectiveChannel])

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'flex-start',
          gap: 2,
          width: '100%'
        }}
      >
        {isLeft && (
          <>
            {/* 사용자 아바타 - 채널 아이콘 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              <Avatar
                src={channelIconUrl}
                alt={effectiveChannel || '채널'}
                sx={{
                  width: 38,
                  height: 38,
                  '& img': {
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain'
                  }
                }}
              />
              <Typography variant='body2Medium' color='text.main' sx={{ fontSize: '12px' }}>
                {message.senderName || '고객'}
              </Typography>
            </Box>

            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-start' }}>
              <MessageBubble
                message={message}
                isLeft={true}
                timeStr={timeStr}
                isFaqSearchMode={isFaqSearchMode}
                onFaqMessageSelect={onFaqMessageSelect}
              />
            </Box>
          </>
        )}

        {!isLeft && (
          <>
            <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-end' }}>
              <MessageBubble message={message} isLeft={false} timeStr={timeStr} />
            </Box>

            {/* 상담사/시스템 아바타 */}
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
              <AgentAvatar message={message} brandInfo={brandInfo} />
              <Typography variant='body2Medium' color='text.main' sx={{ fontSize: '12px' }}>
                {message.senderType === 'SYSTEM' ? '시스템' : message.senderName}
              </Typography>
            </Box>
          </>
        )}
      </Box>
    )
  },
  (prevProps, nextProps) => {
    // 메시지 내용, 시간, brandInfo, fallbackChannelName, FAQ 검색 모드가 동일하면 재렌더링 방지
    const prevChannel = getEffectiveChannelForMessage(prevProps.message, prevProps.fallbackChannelName)
    const nextChannel = getEffectiveChannelForMessage(nextProps.message, nextProps.fallbackChannelName)
    return (
      prevProps.message.id === nextProps.message.id &&
      prevProps.message.content === nextProps.message.content &&
      prevProps.timeStr === nextProps.timeStr &&
      prevChannel === nextChannel &&
      prevProps.message.senderName === nextProps.message.senderName &&
      prevProps.message.senderType === nextProps.message.senderType &&
      prevProps.brandInfo === nextProps.brandInfo &&
      prevProps.isFaqSearchMode === nextProps.isFaqSearchMode &&
      prevProps.onFaqMessageSelect === nextProps.onFaqMessageSelect
    )
  }
)

/**
 * 개별 채팅 메시지 컴포넌트
 */
const ChatMessageItem = ({
  message,
  banWords = [],
  onRetryMessage,
  onDeleteMessage,
  brandInfo,
  fallbackChannelName = '',
  isFaqSearchMode = false,
  onFaqMessageSelect
}) => {
  const timeStr = useMemo(() => formatTime(message.createDate), [message.createDate])
  const isAlertBar = ALERTBAR_MESSAGE_TYPES.has(message.messageType)
  const effectiveChannel = getEffectiveChannelForMessage(message, fallbackChannelName)

  // USER + TEXT 메시지 중 금칙어가 포함된 경우: 금칙어 부분만 배경색과 동일하게 표시 (드래그로 확인)
  if (message.senderType === 'USER' && message.messageType === 'TEXT' && banWords?.length > 0) {
    const content = parseContent(message.content)
    const text = content?.text ?? ''
    if (textContainsBanWord(text, banWords)) {
      return (
        <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-start', gap: 1, width: '100%' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5, flexShrink: 0 }}>
            <Avatar
              src={getChannelIcon(effectiveChannel)}
              alt={effectiveChannel || '채널'}
              sx={{
                width: 38,
                height: 38,
                backgroundColor: 'chat.bg',
                '& img': {
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain'
                }
              }}
            />
            <Typography variant='body2Medium' color='text.main' sx={{ fontSize: '12px' }}>
              {message.senderName || '고객'}
            </Typography>
          </Box>
          <Box sx={{ flex: 1, minWidth: 0, display: 'flex', justifyContent: 'flex-start' }}>
            <BanWordBubble message={message} timeStr={timeStr} banWords={banWords} />
            {isFaqSearchMode && (
              <IconButton
                size='small'
                onClick={() => onFaqMessageSelect?.(message)}
                aria-label='이 메시지로 FAQ 검색'
                sx={{
                  color: 'text.secondary',
                  padding: '4px',
                  flexShrink: 0,
                  '&:hover': { backgroundColor: 'action.hover' }
                }}
              >
                <i className='tabler-search' style={{ fontSize: '18px' }} />
              </IconButton>
            )}
          </Box>
        </Box>
      )
    }
  }

  // START 메시지 특별 처리: StatusMessage + 실제 메시지
  if (message.messageType === 'START') {
    const dateOnly = extractDate(message.createDate)
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
        <StatusMessage
          type={STATUS_MESSAGE_TYPES.CONSULT_START}
          agentName={message.senderName !== '시스템' ? message.senderName : undefined}
          date={dateOnly}
        />
        <RegularChatMessage
          message={message}
          timeStr={timeStr}
          brandInfo={brandInfo}
          fallbackChannelName={fallbackChannelName}
          isFaqSearchMode={isFaqSearchMode}
          onFaqMessageSelect={onFaqMessageSelect}
        />
      </Box>
    )
  }

  // 1단계: 시스템 메시지(CONNECT/HOLD/END/TAKE_OVER/AUTO_CLOSE) => StatusMessage 표시
  if (isAlertBar) {
    const statusProps = mapAlertBarMessageToStatus(message)
    if (statusProps) return <StatusMessage {...statusProps} />
    return null
  }

  // 2단계(채팅 정렬): USER(좌) / 그 외(AGENT/SYSTEM)(우)
  // 3단계(content 내부 타입): text/photo/video/combination/file 실제 UI 처리
  // failed 상태일 때만 재전송/삭제 액션 노출
  if (message.sendStatus === 'failed') {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 0.5 }}>
        <RegularChatMessage
          message={message}
          timeStr={timeStr}
          brandInfo={brandInfo}
          fallbackChannelName={fallbackChannelName}
          isFaqSearchMode={isFaqSearchMode}
          onFaqMessageSelect={onFaqMessageSelect}
        />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Button size='small' variant='outlined' onClick={() => onRetryMessage?.(message)}>
            재전송
          </Button>
          <Button size='small' variant='outlined' color='error' onClick={() => onDeleteMessage?.(message)}>
            삭제
          </Button>
        </Box>
      </Box>
    )
  }
  return (
    <RegularChatMessage
      message={message}
      timeStr={timeStr}
      brandInfo={brandInfo}
      fallbackChannelName={fallbackChannelName}
      isFaqSearchMode={isFaqSearchMode}
      onFaqMessageSelect={onFaqMessageSelect}
    />
  )
}

/**
// * 채팅 메시지 리스트 컴포넌트
 * @param {Object} props
 * @param {Array} props.messages - 채팅 메시지 배열
 * @param {string[]} [props.banWords] - 금지어 목록 (USER TEXT 메시지에서 금칙어 포함 시 텍스트 색상 처리용)
 * @param {Function} [props.onRetryMessage] - sendStatus === 'failed' 메시지 재전송 시 호출
 * @param {Function} [props.onDeleteMessage] - sendStatus === 'failed' 메시지 삭제 시 호출
 * @param {Object} [props.brandInfo] - 브랜드 정보 (소켓 메시지에 brandName 없을 때 지점명/이미지 보정용)
 * @param {string} [props.fallbackChannelName] - 방 채널명 (NEW_CHAT_MESSAGE 등 소켓 메시지에 channelName 없을 때 아바타용)
 */
const ChatMessageList = memo(
  ({
    messages = [],
    banWords = [],
    onRetryMessage,
    onDeleteMessage,
    brandInfo,
    fallbackChannelName = '',
    isFaqSearchMode = false,
    onFaqMessageSelect
  }) => {
    // 시간순으로 재정렬 (숫자 id는 오름차순, temp- 문자열 id는 뒤로)
    const sortedMessages = useMemo(
      () =>
        [...messages].sort((a, b) => {
          const idA = a.id
          const idB = b.id
          if (typeof idA === 'number' && typeof idB === 'number') return idA - idB
          if (typeof idA === 'number') return -1
          if (typeof idB === 'number') return 1
          return (a.createDate || '').localeCompare(b.createDate || '')
        }),
      [messages]
    )

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
          width: '100%'
        }}
      >
        {sortedMessages.map((message, index) => {
          const currentDate = extractDate(message.createDate)
          const prevDate = index > 0 ? extractDate(sortedMessages[index - 1].createDate) : null
          const showDateDivider = currentDate && currentDate !== prevDate

          return (
            <Box key={message.id} sx={{ display: 'flex', flexDirection: 'column', gap: 4, width: '100%' }}>
              {/* 날짜 구분선 렌더링 */}
              {showDateDivider && (
                <Divider
                  sx={{ '&.MuiDivider-root': { '&::before, &::after': { borderColor: 'secondary.lightOpacity' } } }}
                >
                  <Typography variant='body2' color='text.primary'>
                    {formatDate(currentDate)}
                  </Typography>
                </Divider>
              )}
              {/* 개별 채팅 메시지 렌더링 */}
              <ChatMessageItem
                message={message}
                banWords={banWords}
                onRetryMessage={onRetryMessage}
                onDeleteMessage={onDeleteMessage}
                brandInfo={brandInfo}
                fallbackChannelName={fallbackChannelName}
                isFaqSearchMode={isFaqSearchMode}
                onFaqMessageSelect={onFaqMessageSelect}
              />
            </Box>
          )
        })}
      </Box>
    )
  },
  (prevProps, nextProps) => {
    return (
      prevProps.messages === nextProps.messages &&
      prevProps.banWords === nextProps.banWords &&
      prevProps.brandInfo === nextProps.brandInfo &&
      prevProps.fallbackChannelName === nextProps.fallbackChannelName &&
      prevProps.isFaqSearchMode === nextProps.isFaqSearchMode &&
      prevProps.onFaqMessageSelect === nextProps.onFaqMessageSelect
    )
  }
)

export default ChatMessageList
