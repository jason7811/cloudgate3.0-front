'use client'

import { useState } from 'react'

import InputAdornment from '@mui/material/InputAdornment'
import IconButton from '@mui/material/IconButton'

import CustomTextField from '@core/components/mui/TextField'

// ** 비밀번호 필드 (공통 컴포넌트)
export default function PasswordField({
  label = 'Password',
  placeholder = '비밀번호를 입력하세요.',
  value,
  onChange,
  name,
  fullWidth = true,
  required,
  ...props
}) {
  const [isPasswordShown, setIsPasswordShown] = useState(false)

  const handleClickShowPassword = () => setIsPasswordShown(show => !show)

  return (
    <CustomTextField
      fullWidth={fullWidth}
      type={isPasswordShown ? 'text' : 'password'}
      label={label}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      name={name}
      required={required}
      slotProps={{
        input: {
          endAdornment: (
            <InputAdornment position='end'>
              <IconButton edge='end' onClick={handleClickShowPassword} onMouseDown={e => e.preventDefault()}>
                <i className={isPasswordShown ? 'tabler-eye-off' : 'tabler-eye'} />
              </IconButton>
            </InputAdornment>
          )
        }
      }}
      {...props}
    />
  )
}
