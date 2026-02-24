'use client'

import { useState, useEffect, useRef } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'

const TYPO_BODY2 = { variant: 'body2', color: 'text.primary' }

/** content에서 <%변수명%> 구간을 파싱해 [{ type: 'text'|'placeholder', value }] 반환 */
export const parseContentWithPlaceholders = content => {
  if (!content) return []
  return content
    .split(/(<%[^%]+%>)/g)
    .map(part => {
      const match = part.match(/^<%(.+)%>$/)
      if (match) return { type: 'placeholder', value: match[1].trim() }
      return { type: 'text', value: part }
    })
    .filter(p => p.type === 'placeholder' || (p.value?.length ?? 0) > 0)
}

/** segments를 \n 기준으로 줄 단위로 나눔. 반환: lines[][{ type, value }] */
export const segmentsToLines = segments => {
  const lines = []
  let currentLine = []
  for (const seg of segments) {
    if (seg.type === 'placeholder') {
      currentLine.push(seg)
      continue
    }
    const parts = seg.value.split('\n')
    parts.forEach((part, i) => {
      if (i > 0) {
        lines.push(currentLine)
        currentLine = []
      }
      if (part.length > 0) currentLine.push({ type: 'text', value: part })
    })
  }
  if (currentLine.length > 0) lines.push(currentLine)
  return lines
}

const HIDDEN_MEASURE_SX = {
  position: 'absolute',
  visibility: 'hidden',
  whiteSpace: 'pre',
  fontSize: '14px',
  fontFamily: 'inherit'
}

const MeasureVariableField = ({ value }) => {
  const measureRef = useRef(null)
  const [inputWidth, setInputWidth] = useState(40)

  useEffect(() => {
    if (measureRef.current) setInputWidth(Math.max(40, measureRef.current.offsetWidth + 30))
  }, [value])

  return (
    <Box component='span' sx={{ display: 'inline-flex', alignItems: 'center', position: 'relative', flexShrink: 0 }}>
      <Box component='span' ref={measureRef} sx={HIDDEN_MEASURE_SX}>
        {value || ' '}
      </Box>
      <CustomTextField
        variant='outlined'
        value={value}
        size='small'
        inputProps={{ readOnly: true }}
        sx={{
          width: `${inputWidth}px`,
          minWidth: 0,
          '& .MuiInputBase-root': { fontSize: '14px', backgroundColor: 'background.paper' }
        }}
      />
    </Box>
  )
}

/** [앞쪽 텍스트] [TextField] [첫 줄 텍스트] / 아래 행에 [나머지 텍스트] */
const VariableLineWithWrappedText = ({ leftSegments, variableSegment, textAfter }) => {
  const firstLineRef = useRef(null)
  const measureRef = useRef(null)
  const [split, setSplit] = useState({ first: textAfter || '', rest: '' })

  const updateSplit = () => {
    if (!textAfter || !firstLineRef.current?.clientWidth || !measureRef.current) {
      setSplit({ first: textAfter || '', rest: '' })
      return
    }
    const w = firstLineRef.current.clientWidth
    const measure = measureRef.current
    measure.textContent = textAfter
    if (measure.offsetWidth <= w) {
      setSplit({ first: textAfter, rest: '' })
      return
    }
    let lo = 0
    let hi = textAfter.length
    while (lo + 1 < hi) {
      const mid = (lo + hi) >> 1
      measure.textContent = textAfter.slice(0, mid)
      if (measure.offsetWidth <= w) lo = mid
      else hi = mid
    }
    measure.textContent = textAfter.slice(0, lo)
    if (measure.offsetWidth > w && lo > 0) lo -= 1
    setSplit({ first: textAfter.slice(0, lo), rest: textAfter.slice(lo) })
  }

  useEffect(() => {
    updateSplit()
    const el = firstLineRef.current
    if (!el) return
    const ro = new ResizeObserver(updateSplit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [textAfter])

  const measureSx = {
    position: 'absolute',
    visibility: 'hidden',
    whiteSpace: 'nowrap',
    fontSize: '0.875rem',
    fontFamily: 'inherit',
    pointerEvents: 'none'
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.25, minWidth: 0, width: '100%' }}>
      <Box sx={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'baseline', gap: 1, minWidth: 0 }}>
        {leftSegments.map((seg, i) => (
          <Typography key={i} component='span' {...TYPO_BODY2} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
            {seg.value}
          </Typography>
        ))}
        <MeasureVariableField value={variableSegment.value} />
        <Box
          ref={firstLineRef}
          component='span'
          sx={{ position: 'relative', flex: 1, minWidth: 0, overflow: 'hidden' }}
        >
          <Box component='span' ref={measureRef} sx={measureSx} aria-hidden>
            {textAfter}
          </Box>
          <Typography component='span' {...TYPO_BODY2} sx={{ whiteSpace: 'nowrap' }}>
            {split.first}
          </Typography>
        </Box>
      </Box>
      {split.rest ? (
        <Typography {...TYPO_BODY2} sx={{ display: 'block', width: '100%' }}>
          {split.rest}
        </Typography>
      ) : null}
    </Box>
  )
}

/** content 문자열을 파싱해 <%변수%>는 MeasureVariableField, 텍스트는 Typography로 렌더링. 변수 뒤 텍스트는 1행 첫 줄 / 2행 나머지로 분리 */
const ContentWithPlaceholders = ({ content, sx }) => {
  const segments = parseContentWithPlaceholders(content)
  if (!segments.length) return null
  const lines = segmentsToLines(segments)

  return (
    <Box sx={{ ...sx, display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      {lines.map((line, lineIdx) => {
        const phIdx = line.findIndex(s => s.type === 'placeholder')
        const hasTextAfter = phIdx >= 0 && phIdx < line.length - 1 && line[phIdx + 1].type === 'text'

        if (hasTextAfter) {
          return (
            <VariableLineWithWrappedText
              key={lineIdx}
              leftSegments={line.slice(0, phIdx).filter(s => s.type === 'text')}
              variableSegment={line[phIdx]}
              textAfter={line[phIdx + 1].value}
            />
          )
        }
        return (
          <Box
            key={lineIdx}
            sx={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'baseline', gap: 1, minWidth: 0, width: '100%' }}
          >
            {line.map((seg, i) =>
              seg.type === 'text' ? (
                <Typography key={i} component='span' {...TYPO_BODY2} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>
                  {seg.value}
                </Typography>
              ) : (
                <MeasureVariableField key={i} value={seg.value} />
              )
            )}
          </Box>
        )
      })}
    </Box>
  )
}

export default ContentWithPlaceholders
