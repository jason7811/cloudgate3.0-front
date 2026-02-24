'use client'

/**
 * CustomTextField - MUI TextField 기반 커스텀 텍스트 필드
 *
 * @ 지원 Props (커스텀)
 * -----------------------------------------------------------------------
 * @param {string} [labelText] - 라벨 문구. 지정 시 label 대신 사용하며, required·maxLength와 연동됨.
 * @param {boolean} [required=false] - 필수 여부. labelText 사용 시 라벨 옆에 빨간 별표(*) 표시.
 * @param {number} [maxLength] - 최대 글자 수. labelText 사용 시 라벨 옆에 "현재/최대" 표시(TextCountLabel). 지정 시 onChange에서 자동으로 입력값을 maxLength까지로 잘라 전달하며, inputProps.maxLength도 설정함.
 * @param {boolean} [numericOnly=false] - true이면 onChange에서 숫자가 아닌 문자를 제거한 뒤 전달. maxLength와 함께 사용 시 숫자만 남긴 후 maxLength로 자름.
 * @param {React.ReactNode} [action] - 입력 오른쪽에 배치할 버튼 등. 있으면 인풋과 같은 줄에 배치되는 레이아웃으로 렌더링.
 * @param {string} [labelFontSize] - 라벨 폰트 크기 (theme 등과 연동 시 사용).
 * -----------------------------------------------------------------------
 * @ MUI TextField 그대로 전달되는 Props (rest)
 * - value, onChange, placeholder, disabled, fullWidth, error, helperText
 * - size: 'small' | 'medium' | 'large' (기본 'small')
 * - slotProps, inputRef, InputProps, inputProps, SelectProps (select 시), children (select 옵션)
 * - label: labelText 미사용 시에만 적용
 * - variant: 내부에서 'filled' 고정
 * -----------------------------------------------------------------------
 * @ 사용 예
 * - 라벨 + 필수 + 글자 수: labelText='제목', required, maxLength={80}, value, onChange
 * - 라벨 + 버튼: labelText='검색', action={<Button>검색</Button>}
 * - MUI 기본: label='이름', placeholder='입력하세요'
 */

// React Imports
import { forwardRef, useCallback } from 'react'

// MUI Imports
import { styled, useTheme } from '@mui/material/styles'
import TextField from '@mui/material/TextField'
import Box from '@mui/material/Box'
import FormHelperText from '@mui/material/FormHelperText'

// Components
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'

const TextFieldStyled = styled(TextField, {
  shouldForwardProp: prop => prop !== 'bgColor'
})(({ theme, bgColor }) => ({
  '& .MuiInputLabel-root': {
    transform: 'none',
    width: 'fit-content',
    maxWidth: 'none',
    lineHeight: 1.153,
    position: 'relative',
    fontSize: theme.typography.InputLabel.fontSize,
    marginBottom: theme.spacing(1),
    color: 'var(--mui-palette-text-primary)',
    whiteSpace: 'nowrap',
    '&:not(.Mui-error).MuiFormLabel-colorPrimary.Mui-focused': {
      color: 'var(--mui-palette-primary-main) !important'
    },
    '&.Mui-disabled': {
      color: 'var(--mui-palette-text-disabled)'
    },
    '&.Mui-error': {
      color: 'var(--mui-palette-error-main)'
    }
  },
  '& .MuiInputBase-root': {
    backgroundColor: bgColor ? bgColor : 'transparent !important',
    border: `1px solid var(--mui-palette-customColors-inputBorder)`,
    '&:not(.Mui-focused):not(.Mui-disabled):not(.Mui-error):hover': {
      borderColor: 'var(--mui-palette-action-active)'
    },
    '&:before, &:after': {
      display: 'none'
    },
    '&.MuiInputBase-sizeSmall': {
      borderRadius: 'var(--mui-shape-borderRadius)'
    },
    '&.Mui-error': {
      borderColor: 'var(--mui-palette-error-main)'
    },
    '&.Mui-focused': {
      borderWidth: 2,
      '& .MuiInputBase-input:not(.MuiInputBase-readOnly):not([readonly])::placeholder': {
        transform: 'translateX(4px)'
      },
      '& :not(textarea).MuiFilledInput-input': {
        padding: '6.25px 13px'
      },
      '&:not(.Mui-error).MuiInputBase-colorPrimary': {
        borderColor: 'var(--mui-palette-primary-main)',
        boxShadow: 'var(--mui-customShadows-primary-sm)'
      },
      '&.MuiInputBase-colorSecondary': {
        borderColor: 'var(--mui-palette-secondary-main)'
      },
      '&.MuiInputBase-colorInfo': {
        borderColor: 'var(--mui-palette-info-main)'
      },
      '&.MuiInputBase-colorSuccess': {
        borderColor: 'var(--mui-palette-success-main)'
      },
      '&.MuiInputBase-colorWarning': {
        borderColor: 'var(--mui-palette-warning-main)'
      },
      '&.MuiInputBase-colorError': {
        borderColor: 'var(--mui-palette-error-main)'
      },
      '&.Mui-error': {
        borderColor: 'var(--mui-palette-error-main)'
      }
    },
    '&.Mui-disabled': {
      backgroundColor: 'none !important'
    }
  },

  // Adornments
  '& .MuiInputAdornment-root': {
    marginBlockStart: '0px !important',
    '&.MuiInputAdornment-positionStart + .MuiInputBase-input:not(textarea)': {
      paddingInlineStart: '0px !important'
    }
  },
  '& .MuiInputBase-inputAdornedEnd.MuiInputBase-input': {
    paddingInlineEnd: '0px !important'
  },
  '& .MuiInputBase-sizeSmall.MuiInputBase-adornedStart.Mui-focused': {
    paddingInlineStart: '13px',
    '& .MuiInputBase-input': {
      paddingInlineStart: '0px !important'
    }
  },
  '& .MuiInputBase-sizeSmall.MuiInputBase-adornedStart:not(.MuiAutocomplete-inputRoot)': {
    paddingInlineStart: '14px'
  },
  '& .MuiInputBase-sizeSmall.MuiInputBase-adornedEnd:not(.MuiAutocomplete-inputRoot)': {
    paddingInlineEnd: '14px'
  },
  '& .MuiInputBase-sizeSmall.MuiInputBase-adornedEnd.Mui-focused:not(.MuiAutocomplete-inputRoot)': {
    paddingInlineEnd: '13px',
    '& .MuiInputBase-input': {
      paddingInlineEnd: '0px !important'
    }
  },
  '& :not(.MuiInputBase-sizeSmall).MuiInputBase-adornedStart.Mui-focused': {
    paddingInlineStart: '15px',
    '& .MuiInputBase-input': {
      paddingInlineStart: '0px !important'
    }
  },
  '& :not(.MuiInputBase-sizeSmall).MuiInputBase-adornedStart': {
    paddingInlineStart: '16px'
  },
  '& :not(.MuiInputBase-sizeSmall).MuiInputBase-adornedEnd.Mui-focused': {
    paddingInlineEnd: '15px',
    '& .MuiInputBase-input': {
      paddingInlineEnd: '0px !important'
    }
  },
  '& :not(.MuiInputBase-sizeSmall).MuiInputBase-adornedEnd': {
    paddingInlineEnd: '16px'
  },
  '& .MuiInputAdornment-sizeMedium': {
    'i, svg': {
      fontSize: '1.25rem'
    }
  },
  '& .MuiInputBase-input': {
    '&:not(textarea).MuiInputBase-inputSizeSmall': {
      padding: '7.25px 14px'
    },
    '&:not(.MuiInputBase-readOnly):not([readonly])::placeholder': {
      transition: theme.transitions.create(['opacity', 'transform'], {
        duration: theme.transitions.duration.shorter
      })
    }
  },
  '& :not(.MuiInputBase-sizeSmall).MuiInputBase-root': {
    borderRadius: '8px',
    fontSize: '17px',
    lineHeight: '1.41',
    '& .MuiInputBase-input': {
      padding: '10.8px 1px 10.8px 1px'
    },
    '&.Mui-focused': {
      '& .MuiInputBase-input': {
        padding: '9.8px 0px 9.8px 1px'
      }
    }
  },
  '& .MuiFormHelperText-root': {
    lineHeight: 1.154,
    margin: theme.spacing(1, 0, 0),
    fontSize: theme.typography.body2.fontSize,
    '&.Mui-error': {
      color: 'var(--mui-palette-error-main)'
    },
    '&.Mui-disabled': {
      color: 'var(--mui-palette-text-disabled)'
    }
  },

  // For Select
  '& .MuiSelect-select.MuiInputBase-inputSizeSmall, & .MuiNativeSelect-select.MuiInputBase-inputSizeSmall': {
    '& ~ i, & ~ svg': {
      inlineSize: '1.125rem',
      blockSize: '1.125rem'
    }
  },
  '& .MuiSelect-select': {
    // lineHeight: 1.5,
    minHeight: 'unset !important',
    lineHeight: '1.4375em',
    '&.MuiInputBase-input': {
      paddingInlineEnd: '32px !important'
    }
  },
  '& .Mui-focused .MuiSelect-select': {
    '& ~ i, & ~ svg': {
      right: '0.9375rem'
    }
  },
  '& .MuiSelect-select:focus, & .MuiNativeSelect-select:focus': {
    backgroundColor: bgColor ? bgColor : 'transparent'
  },

  // For Autocomplete
  '& :not(.MuiInputBase-sizeSmall).MuiAutocomplete-inputRoot': {
    paddingBlock: '5.55px',
    '& .MuiAutocomplete-input': {
      paddingInline: '8px !important',
      paddingBlock: '5.25px !important'
    },
    '&.Mui-focused .MuiAutocomplete-input': {
      paddingInlineStart: '7px !important'
    },
    '&.Mui-focused': {
      paddingBlock: '4.55px !important'
    },
    '& .MuiAutocomplete-endAdornment': {
      top: 'calc(50% - 12px)'
    }
  },
  '& .MuiAutocomplete-inputRoot.MuiInputBase-sizeSmall': {
    paddingBlock: '4.75px !important',
    paddingInlineStart: '10px',
    '&.Mui-focused': {
      paddingBlock: '3.75px !important',
      paddingInlineStart: '9px',
      '.MuiAutocomplete-input': {
        paddingBlock: '2.5px',
        paddingInline: '3px !important'
      }
    },
    '& .MuiAutocomplete-input': {
      paddingInline: '3px !important'
    }
  },
  '& .MuiAutocomplete-inputRoot': {
    display: 'flex',
    gap: '0.25rem',
    '& .MuiAutocomplete-tag': {
      margin: 0
    }
  },
  '& .MuiAutocomplete-inputRoot.Mui-focused .MuiAutocomplete-endAdornment': {
    right: '.9375rem'
  },

  // For Textarea
  '& .MuiInputBase-multiline': {
    '&.MuiInputBase-sizeSmall': {
      padding: '6px 14px',
      '&.Mui-focused': {
        padding: '5px 13px'
      }
    },
    '& textarea.MuiInputBase-inputSizeSmall:placeholder-shown': {
      overflowX: 'hidden'
    }
  }
}))

const CustomTextField = forwardRef((props, ref) => {
  const {
    size = 'small',
    slotProps,
    labelText,
    required,
    maxLength,
    numericOnly,
    value,
    labelFontSize,
    action,
    helperText,
    error,
    fullWidth,
    bgColor,
    ...rest
  } = props

  const theme = useTheme()

  // numericOnly면 숫자만 남김, maxLength가 있으면 입력값을 최대 길이로 제한
  const handleChange = useCallback(
    e => {
      if (e?.target?.value != null && typeof e.target.value === 'string') {
        let v = e.target.value
        if (numericOnly) v = v.replace(/\D/g, '')
        if (maxLength != null) v = v.slice(0, maxLength)
        e.target.value = v
      }
      rest.onChange?.(e)
    },
    [numericOnly, maxLength, rest.onChange]
  )

  const mergedInputProps =
    maxLength != null ? { ...rest.inputProps, maxLength } : rest.inputProps

  const restWithLimit = { ...rest, onChange: handleChange, inputProps: mergedInputProps }

  // labelText가 있으면 label에 required 표시와 TextCountLabel을 함께 표시 (SurveyRegister 방식)
  const customLabel =
    labelText !== undefined ? (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <span>
          {labelText}
          {required && <span style={{ color: 'var(--mui-palette-error-main)' }}> *</span>}
        </span>

        {maxLength !== undefined && (
          <TextCountLabel label='' value={value?.length || 0} limit={maxLength} typoType='body2' sx={{ mt: 0 }} />
        )}
      </Box>
    ) : (
      rest.label
    )

  // action이 있으면 인풋과 버튼을 같은 줄에 배치하는 구조로 변경
  if (action) {
    return (
      <Box sx={{ width: fullWidth ? '100%' : 'auto' }}>
        {/* Label 영역 - TextFieldStyled의 label 스타일과 동일하게 적용 */}
        {customLabel && (
          <Box
            sx={{
              fontSize: theme.typography.InputLabel.fontSize,
              lineHeight: 1.153,
              marginBottom: theme.spacing(1),
              color: error ? 'var(--mui-palette-error-main)' : 'var(--mui-palette-text-primary)',
              whiteSpace: 'nowrap'
            }}
          >
            {customLabel}
          </Box>
        )}

        {/* Input + Action 영역 */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', width: '100%' }}>
          <TextFieldStyled
            size={size}
            inputRef={ref}
            {...restWithLimit}
            label={undefined}
            value={value}
            variant='filled'
            fullWidth
            error={error}
            helperText={undefined}
            bgColor={bgColor}
            slotProps={{
              ...slotProps,
              inputLabel: { ...slotProps?.inputLabel, shrink: true }
            }}
          />
          <Box sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{action}</Box>
        </Box>

        {/* HelperText 영역 (에러 메시지) */}
        {helperText && (
          <FormHelperText
            error={error}
            sx={{
              marginTop: 1.5,
              marginLeft: 0,
              marginRight: 0,
              fontSize: '13px',
              lineHeight: '13px',
              fontWeight: 400
            }}
          >
            {helperText}
          </FormHelperText>
        )}
      </Box>
    )
  }

  // action이 없으면 기존 구조 유지
  return (
    <TextFieldStyled
      size={size}
      inputRef={ref}
      {...restWithLimit}
      label={customLabel}
      value={value}
      variant='filled'
      fullWidth={fullWidth}
      error={error}
      helperText={helperText}
      bgColor={bgColor}
      slotProps={{
        ...slotProps,
        inputLabel: { ...slotProps?.inputLabel, shrink: true }
      }}
    />
  )
})

export default CustomTextField
