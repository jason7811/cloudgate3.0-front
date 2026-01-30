'use client'

import { useState, useRef, useEffect } from 'react'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import RadioGroup from '@mui/material/RadioGroup'
import Radio from '@mui/material/Radio'
import { Chip } from '@mui/material'
import { BaseCard, BaseCardContent } from '@/@brand/components'
import CustomTextField from '@/@core/components/mui/TextField'
import FileUploadBox from '@/components/inputs/FileUploader/FileUploadBox'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'
import TitleHeader from '@/components/navigation/TitleHeader/TitleHeader'
import { DROPZONE_CONFIG_TEMPLATE_IMAGE } from '@/utils/dropzone/dropzoneConfigs'
import { useDropzoneFile } from '@/utils/dropzone'
import { useAlert } from '@/components/dialog/AlertTwc'
import TemplatePreviewDialog from '../shared/TemplatePreviewDialog'

function TemplateRegisterPage() {
  const tagInputRef = useRef(null) // 태그 input ref 추가
  const measureRef = useRef(null) // 텍스트 너비 측정용 ref
  const isProcessingRef = useRef(false) // Enter 처리 중 플래그
  const { showAlert } = useAlert()

  const [templateName, setTemplateName] = useState('')
  const [templateContent, setTemplateContent] = useState('')
  const [displayStatus, setDisplayStatus] = useState(true)
  const [imageTemplate, setImageTemplate] = useState('N') // 이미지 템플릿 사용 여부
  const [tags, setTags] = useState([]) // 태그 배열로 변경
  const [tagInput, setTagInput] = useState('') // 태그 입력 필드
  const [inputWidth, setInputWidth] = useState(60) // 입력 필드 너비
  const [previewOpen, setPreviewOpen] = useState(false) // 미리보기 모달 열기 여부

  // 이미지 업로드 관련
  const { files, dropzoneDisabled, getRootProps, getInputProps, handleRemoveFile } = useDropzoneFile({
    config: DROPZONE_CONFIG_TEMPLATE_IMAGE,
    showAlert
  })

  // 입력 너비 자동 조정
  useEffect(() => {
    if (measureRef.current) {
      const width = measureRef.current.offsetWidth
      setInputWidth(Math.max(60, width + 16)) // 최소 60px, 여유 16px (한글 조합 대비)
    }
  }, [tagInput])

  // 태그 삭제 핸들러
  const handleDeleteTag = tagToDelete => {
    setTags(tags.filter(tag => tag !== tagToDelete))
  }

  // 태그 입력 변경 핸들러
  const handleTagInputChange = e => {
    if (!isProcessingRef.current) {
      setTagInput(e.target.value)
    }
  }

  // Enter 키 핸들러
  const handleKeyDown = e => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.stopPropagation()
      isProcessingRef.current = true

      const trimmedTag = tagInput.trim()
      if (trimmedTag && !tags.includes(trimmedTag) && tags.length < 20) {
        setTags(prev => [...prev, trimmedTag])
      }

      setTagInput('')

      // 처리 완료 후 플래그 해제
      setTimeout(() => {
        isProcessingRef.current = false
        if (tagInputRef.current) {
          tagInputRef.current.focus()
        }
      }, 0)
    }
  }

  const handleImageTemplateChange = value => {
    setImageTemplate(value)
  }

  // 필수 값 확인
  const isValid = () => {
    const hasTemplateName = templateName.trim() !== ''
    if (imageTemplate === 'Y') {
      // 이미지 템플릿인 경우 이미지 파일 필수
      return hasTemplateName && files.length > 0
    } else {
      // 텍스트 템플릿인 경우 텍스트 내용 필수
      return hasTemplateName && templateContent.trim() !== ''
    }
  }

  const handlePreview = () => {
    setPreviewOpen(true)
  }

  const handleClosePreview = () => {
    setPreviewOpen(false)
  }

  return (
    <Grid container direction='column' rowSpacing={6}>
      <Grid size={12}>
        <TitleHeader
          title='템플릿 등록'
          subtitle='새로운 상담 템플릿을 등록할 수 있습니다.'
          tooltipContent='템플릿 등록 시 템플릿명과 내용은 필수입니다.'
        />
      </Grid>

      <Grid size={12}>
        <BaseCard>
          <BaseCardContent>
            <Grid container rowSpacing={6}>
              <Grid size={12}>
                <Typography variant='h6'>템플릿 정보</Typography>
              </Grid>

              {/* 템플릿명 & 이미지 템플릿 */}
              <Grid size={12} sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
                {/* 템플릿명 - 남은 공간 모두 차지 */}
                <Box sx={{ flex: 1 }}>
                  <CustomTextField
                    labelText='템플릿명'
                    value={templateName}
                    onChange={e => setTemplateName(e.target.value)}
                    placeholder='템플릿명을 입력하세요'
                    fullWidth
                    required
                    maxLength={50}
                  />
                </Box>

                {/* 이미지 템플릿 라디오 그룹 - 고정 크기 */}
                <Box sx={{ display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                  <Typography color='text.primary' variant='InputLabel' sx={{ mb: 1 }}>
                    이미지 템플릿
                  </Typography>
                  <RadioGroup
                    value={imageTemplate}
                    row={true}
                    sx={{ display: 'flex', flexDirection: 'row', gap: 2 }}
                    onChange={event => handleImageTemplateChange(event.target.value)}
                  >
                    <FormControlLabel value='Y' control={<Radio />} label='사용' sx={{ whiteSpace: 'nowrap' }} />
                    <FormControlLabel value='N' control={<Radio />} label='사용 안 함' sx={{ whiteSpace: 'nowrap' }} />
                  </RadioGroup>
                </Box>
              </Grid>

              {/* 템플릿 내용 - 조건부 렌더링 */}
              <Grid size={12}>
                {imageTemplate === 'Y' ? (
                  // 이미지 업로드
                  <Box>
                    <Typography color='text.primary' variant='InputLabel' sx={{ mb: 1 }}>
                      이미지 <span style={{ color: 'var(--mui-palette-error-main)' }}>*</span>
                    </Typography>
                    <Box border={1} borderColor='customColors.inputBorder' borderRadius={1}>
                      <FileUploadBox
                        files={files}
                        onRemoveFile={handleRemoveFile}
                        dropzoneDisabled={dropzoneDisabled}
                        getRootProps={getRootProps}
                        getInputProps={getInputProps}
                        defaultText={{
                          title: '템플릿에 사용할 이미지를 등록해주세요.',
                          description: '지원 확장자는 JPG, PNG, JPEG, GIF입니다.'
                        }}
                      />
                    </Box>
                  </Box>
                ) : (
                  // 텍스트 입력
                  <CustomTextField
                    labelText='템플릿 내용'
                    value={templateContent}
                    onChange={e => setTemplateContent(e.target.value)}
                    placeholder='템플릿 내용을 입력하세요'
                    fullWidth
                    multiline
                    rows={8}
                    required
                    maxLength={1000}
                  />
                )}
              </Grid>

              {/* 태그 */}
              <Grid size={12}>
                <Typography color='text.primary' variant='InputLabel' sx={{ mb: 1 }}>
                  태그
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, alignItems: 'center', position: 'relative' }}>
                  {/* 숨겨진 텍스트 너비 측정용 span */}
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
                    {tagInput || '태그 입력'}
                  </span>
                  {/* 태그 입력 필드 (outlined) */}
                  <Chip
                    label={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <input
                          ref={tagInputRef}
                          value={tagInput}
                          onChange={handleTagInputChange}
                          onKeyDown={handleKeyDown}
                          placeholder='태그 입력'
                          maxLength={20}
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
                          style={{ fontSize: '16px', color: 'var(--mui-palette-text-secondary)' }}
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
                  {/* 생성된 태그들 (tonal) */}
                  {tags.map((tag, index) => (
                    <Chip
                      key={index}
                      label={tag}
                      variant='tonal'
                      sx={{ height: '24px' }}
                      onDelete={() => handleDeleteTag(tag)}
                    />
                  ))}
                </Box>
              </Grid>

              {/* 사용 여부 */}
              <Grid size={12}>
                <FormControlLabel
                  control={<Switch checked={displayStatus} onChange={e => setDisplayStatus(e.target.checked)} />}
                  label='사용 여부'
                />
              </Grid>
            </Grid>
          </BaseCardContent>
        </BaseCard>
      </Grid>

      <Grid size={12} sx={{ width: CONTENT_WIDTH, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant='tonal' color='primary' disabled={!isValid()} onClick={handlePreview}>
          미리보기
        </Button>
        <Button
          variant='contained'
          color='primary'
          sx={{ width: 'fit-content', alignSelf: 'flex-end' }}
          disabled={!isValid()}
        >
          저장
        </Button>
      </Grid>

      {/* 미리보기 다이얼로그 */}
      <TemplatePreviewDialog
        open={previewOpen}
        onClose={handleClosePreview}
        templateData={{
          templateName,
          tags,
          templateContent,
          imageFiles: files,
          imageTemplate,
          displayStatus
        }}
      />
    </Grid>
  )
}

export default TemplateRegisterPage
