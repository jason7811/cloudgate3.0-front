'use client'
import { useState } from 'react'

import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import Box from '@mui/material/Box'
import FileUploaderSingle from '@/components/FileUploader/FileUploaderSingle'
import { useDropzoneFile } from '@/utils/dropzone'
import { DROPZONE_CONFIG_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { useAlert } from '@components/AlertTwc'
import Grid from '@mui/material/Grid2'
import SurveyItems from './register/SurveyItems'
import Button from '@mui/material/Button'

const SurveyRegister = () => {
  const [surveyItems, setSurveyItems] = useState([{ id: 1 }])
  const [surveyTitle, setSurveyTitle] = useState('')
  const { showAlert } = useAlert()

  const { files, dropzoneDisabled, getRootProps, getInputProps, handleRemoveFile } = useDropzoneFile({
    config: DROPZONE_CONFIG_IMAGE,
    showAlert
  })

  const handleAddSurveyItem = () => {
    const newId = Math.max(...surveyItems.map(item => item.id), 0) + 1
    setSurveyItems([...surveyItems, { id: newId }])
  }

  const handleDeleteQuestion = surveyItemId => {
    // 최소 1개 이상의 질문은 유지
    if (surveyItems.length > 1) {
      setSurveyItems(surveyItems.filter(item => item.id !== surveyItemId))
    } else {
      showAlert('최소 1개 이상의 질문이 필요합니다.', 'warning')
    }
  }

  const titleCount = (surveyTitle || '').length

  return (
    <Grid container direction='column' sx={{ gap: '16px' }}>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>
            설문조사 기간{' '}
            <Typography component='span' color='primary.main'>
              *
            </Typography>
          </Typography>
          <Box pt={'16px'} sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, width: '100%' }}>
            <CustomTextField label='시작일' sx={{ flex: 1 }} placeholder='시작일을 선택해주세요.' />
            <Typography sx={{ marginTop: '28px', flexShrink: 0 }}>~</Typography>
            <CustomTextField label='종료일' sx={{ flex: 1 }} placeholder='종료일을 선택해주세요.' />
          </Box>
        </BrandCardContent>
      </BrandCard>
      <BrandCard sx={{ height: '245px' }}>
        <BrandCardContent sx={{ p: 0, height: '100%' }}>
          <FileUploaderSingle
            files={files}
            onRemoveFile={handleRemoveFile}
            dropzoneDisabled={dropzoneDisabled}
            dropzoneConfig={DROPZONE_CONFIG_IMAGE}
            getRootProps={getRootProps}
            getInputProps={getInputProps}
          />
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6' sx={{ display: 'flex', alignItems: 'center' }}>
            설문조사 제목{' '}
            <Typography component='span' color='primary.main'>
              *
            </Typography>{' '}
            <Typography component='span' color='text.disabled' sx={{ ml: 1 }}>
              (
            </Typography>
            <Typography component='span' color='primary.main'>
              {titleCount}
            </Typography>
            <Typography component='span' color='text.disabled'>
              /50)
            </Typography>
          </Typography>

          <CustomTextField
            value={surveyTitle}
            onChange={e => {
              setSurveyTitle(e.target.value)
            }}
            fullWidth
            sx={{
              mt: '16px',
              '& .MuiInputBase-root': {
                height: '56px'
              }
            }}
            placeholder='진행할 설문조사 제목을 입력하세요.'
          />
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <BrandCardContent>
          <Typography variant='h6'>설문조사 설명</Typography>
          <CustomTextField
            fullWidth
            multiline
            minRows={4}
            placeholder='설문조사 안내 메시지를 입력하세요.'
            sx={{
              mt: '16px'
            }}
          />
        </BrandCardContent>
      </BrandCard>
      {surveyItems.map(item => (
        <SurveyItems
          key={item.id}
          surveyItemId={item.id}
          surveyItems={surveyItems}
          onSurveyItemsChange={setSurveyItems}
          onDeleteQuestion={handleDeleteQuestion}
        />
      ))}

      <Box
        width='100%'
        height='63px'
        border={1}
        borderColor='customColors.inputBorder'
        borderRadius='6px'
        px='11px'
        backgroundColor='secondary.lighterOpacity'
        display='flex'
        alignItems='center'
        justifyContent='center'
        sx={{ gap: '10px', cursor: 'pointer' }}
        onClick={handleAddSurveyItem}
      >
        <i className='tabler-circle-plus text-[20px]' style={{ color: 'var(--mui-palette-primary-main)' }} />
        <Typography variant='h6' color='primary.main'>
          설문 항목 추가
        </Typography>
      </Box>
      <Box flexDirection={'row-reverse'} sx={{ display: 'flex', gap: 2 }}>
        <Button variant='tonal'>미리보기</Button>
        <Button variant='contained' color='primary'>
          저장
        </Button>
        <Button variant='tonal' color='secondary'>
          취소
        </Button>
      </Box>
    </Grid>
  )
}

export default SurveyRegister
