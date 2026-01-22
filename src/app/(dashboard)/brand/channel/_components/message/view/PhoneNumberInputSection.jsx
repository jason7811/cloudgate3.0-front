'use client'

import { Box, Typography, IconButton } from '@mui/material'
import { Controller } from 'react-hook-form'

import CustomTextField from '@/@core/components/mui/TextField'

const PhoneNumberInputSection = ({
  control,
  name,
  errors,
  disabled,
  maxCount = 3,
  instruction,
  showInstruction = true
}) => {
  // 버튼 개수 계산 함수
  const getButtonCount = (index, totalCount, maxCount, disabled) => {
    const isLast = index === totalCount - 1
    const canAdd = totalCount < maxCount
    const canDelete = totalCount >= 2

    const showDeleteButton = canDelete && !disabled
    const showAddButton = isLast && canAdd && !disabled

    let count = 0

    if (showDeleteButton) count++
    if (showAddButton) count++

    return count
  }

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        // 최대 버튼 개수 계산
        const maxButtonCount = field.value.reduce((max, _, index) => {
          const buttonCount = getButtonCount(index, field.value.length, maxCount, disabled)

          return Math.max(max, buttonCount)
        }, 0)

        // 최대 버튼 개수에 따라 버튼 영역 너비 결정
        const buttonAreaWidth = maxButtonCount === 0 ? '0px' : maxButtonCount === 1 ? '48px' : '88px'

        return (
          <>
            {field.value.map((number, index) => {
              const isLast = index === field.value.length - 1
              const canAdd = field.value.length < maxCount
              const canDelete = field.value.length >= 2

              const showDeleteButton = canDelete && !disabled
              const showAddButton = isLast && canAdd && !disabled

              return (
                <Box key={index} sx={{ display: 'flex', gap: 1, mb: 2, alignItems: 'flex-start' }}>
                  <CustomTextField
                    sx={{ flex: 1 }}
                    placeholder='- 없이 번호만 입력하세요.'
                    value={number || ''}
                    onChange={e => {
                      const newNumbers = [...field.value]

                      newNumbers[index] = e.target.value
                      field.onChange(newNumbers)
                    }}
                    error={Boolean(errors?.[index] && number && number.trim() !== '')}
                    helperText={errors?.[index] && number && number.trim() !== '' ? errors[index].message : ''}
                    InputProps={{
                      readOnly: disabled
                    }}
                  />
                  <Box sx={{ display: 'flex', gap: 0.5, width: buttonAreaWidth, flexShrink: 0 }}>
                    {showDeleteButton && (
                      <IconButton
                        onClick={() => {
                          const newNumbers = field.value.filter((_, i) => i !== index)

                          field.onChange(newNumbers)
                        }}
                      >
                        <i className='tabler-trash' style={{ fontSize: '20px' }} />
                      </IconButton>
                    )}
                    {showAddButton && (
                      <IconButton
                        onClick={() => {
                          field.onChange([...field.value, ''])
                        }}
                      >
                        <i className='tabler-plus' style={{ fontSize: '20px' }} />
                      </IconButton>
                    )}
                  </Box>
                </Box>
              )
            })}
            {showInstruction && instruction && (
              <Typography variant='body2' color='text.secondary' sx={{ mt: -1 }}>
                {instruction}
              </Typography>
            )}
          </>
        )
      }}
    />
  )
}

export default PhoneNumberInputSection
