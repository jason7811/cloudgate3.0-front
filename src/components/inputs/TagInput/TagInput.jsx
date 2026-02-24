'use client'

import { useState, useRef, useEffect } from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { Chip } from '@mui/material'

/**
 * TagInput - 자유 입력형 태그 입력 컴포넌트
 * Enter로 태그 추가, 칩 삭제 버튼으로 제거
 * @param {string[]} value - 태그 문자열 배열
 * @param {function(string[]): void} onChange - 태그 배열 변경 시 호출
 * @param {string} [label='태그'] - 라벨 텍스트
 * @param {string} [placeholder='태그 입력'] - 입력 필드 placeholder
 * @param {number} [maxTags=20] - 최대 태그 개수
 * @param {number} [maxLengthPerTag=20] - 태그당 최대 글자 수
 */
const TagInput = ({
  value = [],
  onChange,
  label = '태그',
  placeholder = '태그 입력',
  maxTags = 20,
  maxLengthPerTag = 20
}) => {
  const tagInputRef = useRef(null)
  const measureRef = useRef(null)
  const isProcessingRef = useRef(false)
  const [tagInput, setTagInput] = useState('')
  const [inputWidth, setInputWidth] = useState(60)

  const tags = Array.isArray(value) ? value : []

  useEffect(() => {
    if (measureRef.current) {
      const width = measureRef.current.offsetWidth
      setInputWidth(Math.max(60, width + 16))
    }
  }, [tagInput])

  const handleDeleteTag = tagToDelete => {
    onChange(tags.filter(tag => tag !== tagToDelete))
  }

  const handleTagInputChange = e => {
    if (!isProcessingRef.current) {
      setTagInput(e.target.value)
    }
  }

  const addTag = () => {
    isProcessingRef.current = true
    const trimmedTag = tagInput.trim()
    if (trimmedTag && !tags.includes(trimmedTag) && tags.length < maxTags) {
      onChange([...tags, trimmedTag])
    }
    setTagInput('')
    setTimeout(() => {
      isProcessingRef.current = false
      if (tagInputRef.current) {
        tagInputRef.current.focus()
      }
    }, 0)
  }

  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      addTag()
    }
  }

  const handleIconClick = e => {
    e.preventDefault()
    e.stopPropagation()
    addTag()
  }

  return (
    <Box>
      <Typography color='text.primary' variant='InputLabel' sx={{ mb: 1 }}>
        {label}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', position: 'relative' }}>
        <span
          ref={measureRef}
          style={{
            position: 'absolute',
            visibility: 'hidden',
            whiteSpace: 'pre',
            fontSize: '13px',
            fontFamily: 'inherit'
          }}
        >
          {tagInput || placeholder}
        </span>
        <Chip
          label={
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <input
                ref={tagInputRef}
                value={tagInput}
                onChange={handleTagInputChange}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                maxLength={maxLengthPerTag}
                style={{
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  fontSize: '13px',
                  color: 'inherit',
                  width: `${inputWidth}px`,
                  minWidth: '65px'
                }}
              />
              <i
                className='tabler-edit'
                style={{ fontSize: '16px', color: 'var(--mui-palette-text-secondary)', cursor: 'pointer' }}
                onClick={handleIconClick}
                role='button'
                aria-label='태그 추가'
              />
            </Box>
          }
          variant='outlined'
          sx={{
            height: '24px',
            width: 'fit-content',
            minWidth: '100px',
            '& .MuiChip-label': {
              padding: '0 8px'
            }
          }}
        />
        {tags.map((tag, index) => (
          <Chip
            key={`${tag}-${index}`}
            label={tag}
            variant='tonal'
            sx={{ height: '24px' }}
            onDelete={() => handleDeleteTag(tag)}
          />
        ))}
      </Box>
    </Box>
  )
}

export default TagInput
