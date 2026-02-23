'use client'

import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import TextCountLabel from '@/components/display/TextCountLabel/TextCountLabel'
import { Controller } from 'react-hook-form'

export default function SMSSendMessageView({
  control,
  attachedImages,
  removeAttachedImage,
  fileInputRef,
  onImageAttachClick,
  onImageFileChange,
  messageLabel,
  byteLength,
  messageLimit,
  onOpenTemplate
}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, p: 6, pl: 0 }}>
      <Typography variant='InputLabel'>발송 메시지</Typography>
      <input
        ref={fileInputRef}
        type='file'
        accept='image/*'
        multiple
        style={{ display: 'none' }}
        onChange={onImageFileChange}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          height: '627px',
          border: '1px solid var(--mui-palette-divider)',
          borderRadius: '6px',
          overflow: 'hidden',
          p: 6
        }}
      >
        <Box sx={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <Box
            sx={{
              flex: 1,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid var(--mui-palette-divider)',
              borderRadius: '6px',
              overflow: 'hidden'
            }}
          >
            <Controller
              name='message'
              control={control}
              render={({ field }) => (
                <>
                  <Box
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2,
                      overflow: 'auto'
                    }}
                  >
                    {attachedImages.length > 0 && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                          mb: '10px',
                          flexShrink: 0
                        }}
                      >
                        {attachedImages.map(({ id, preview }) => (
                          <Box
                            key={id}
                            sx={{
                              position: 'relative',
                              maxWidth: 388,
                              flexShrink: 0
                            }}
                          >
                            <Box
                              component='img'
                              src={preview}
                              alt='첨부'
                              sx={{
                                width: '100%',
                                maxWidth: 388,
                                height: 'auto',
                                display: 'block',
                                borderRadius: 1,
                                objectFit: 'contain',
                                backgroundColor: 'action.hover'
                              }}
                            />
                            <Box
                              onClick={() => removeAttachedImage(id)}
                              sx={{
                                position: 'absolute',
                                top: 8,
                                right: 8,
                                width: 30,
                                height: 30,
                                borderRadius: '6px',
                                backgroundColor: 'customColors.paperBg',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                color: 'secondary.main',
                                '&:hover': { backgroundColor: 'customColors.chatBg' }
                              }}
                            >
                              <i className='tabler-trash' style={{ fontSize: 20 }} />
                            </Box>
                          </Box>
                        ))}
                      </Box>
                    )}
                    <TextField
                      {...field}
                      fullWidth
                      multiline
                      variant='standard'
                      placeholder={`메시지를 입력하세요,\n90byte 초과 시 LMS로 자동 전환되고,\n이미지 첨부 시 MMS로 자동 전환됩니다.`}
                      InputProps={{ disableUnderline: true }}
                      sx={{
                        flexShrink: 0,
                        minHeight: 70,
                        '& .MuiInputBase-root': {
                          border: 'none',
                          padding: '0px 6px',
                          minHeight: 100,
                          alignItems: 'flex-start'
                        },
                        '& textarea': { minHeight: '100px !important' }
                      }}
                    />
                  </Box>
                </>
              )}
            />
          </Box>
          <Box sx={{ py: 1, flexShrink: 0 }}>
            <TextCountLabel label={messageLabel} value={byteLength} limit={messageLimit} unit=' byte' />
          </Box>
        </Box>
        <div className='flex flex-col gap-4 align-center justify-center'>
          <Button variant='contained' color='primary' fullWidth>
            보내기
          </Button>
          <div className='flex align-center justify-center gap-2'>
            <Button
              variant='tonal'
              color='primary'
              size='small'
              startIcon={<i className='tabler-bookmark' />}
              onClick={onOpenTemplate}
            >
              템플릿 선택
            </Button>
            <Button
              variant='tonal'
              color='primary'
              size='small'
              startIcon={<i className='tabler-photo' />}
              onClick={onImageAttachClick}
            >
              이미지 첨부
            </Button>
          </div>
        </div>
      </Box>
    </Box>
  )
}
