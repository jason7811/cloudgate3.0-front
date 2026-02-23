'use client'

import { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import Grid from '@mui/material/Grid2'
import InputAdornment from '@mui/material/InputAdornment'
import { useForm } from 'react-hook-form'

import Tab from '@mui/material/Tab'
import TabPanel from '@mui/lab/TabPanel'
import TabContext from '@mui/lab/TabContext'
import CustomTabList from '@core/components/mui/TabList'
import CustomTextField from '@/@core/components/mui/TextField'
import NoContentCard from '@/components/cards/NoContentCard'
import api from '@/api/deskApi'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'

// ---------------------------------------------------------------------------
// 상수
// ---------------------------------------------------------------------------
const DEFAULT_VALUES = { imageDescription: '' }
const MAX_FILES = 10
const MAX_IMAGE_SIZE = 5 * 1024 * 1024 // 5MB
const MAX_VIDEO_SIZE = 20 * 1024 * 1024 // 20MB
const MAX_TOTAL_SIZE = 200 * 1024 * 1024 // 200MB
const ALLOWED_IMAGE_EXTENSIONS = ['jpg', 'jpeg', 'png', 'gif']
const ALLOWED_VIDEO_EXTENSIONS = ['mp4', 'mov']
/** 네이버톡톡, 카카오톡 상담톡은 동영상 업로드 불가 */
const CHANNELS_NO_VIDEO = ['NAVER_TALK', 'KAKAO_TALK', 'KAKAO_COUNSEL', 'NAVER']

const getFileExtension = file => {
  const name = file.name ?? ''
  const i = name.lastIndexOf('.')
  return i < 0 ? '' : name.slice(i + 1).toLowerCase()
}

const isAllowedImage = file => {
  const ext = getFileExtension(file)
  return file.type.startsWith('image/') && ALLOWED_IMAGE_EXTENSIONS.includes(ext)
}

const isAllowedVideo = file => {
  const ext = getFileExtension(file)
  return file.type.startsWith('video/') && ALLOWED_VIDEO_EXTENSIONS.includes(ext)
}

const IMAGE_TEMPLATE_PARAMS = {
  types: 'IMAGE',
  searchData: '',
  searchType: 'QUESTION',
  displayStatus: 'SHOW',
  page: 1,
  size: 8
}

const CONTENT_BOX_SX = {
  border: 1,
  borderColor: 'customColors.inputBorder',
  borderRadius: '6px',
  width: '100%',
  minWidth: 0,
  height: '500px',
  overflow: 'hidden'
}

const CENTER_FLEX_SX = {
  flex: 1,
  minHeight: 0,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center'
}

const getTemplateListFromRes = res => {
  const raw = res?.data
  const list = raw?.data ?? raw?.content ?? raw ?? []
  return Array.isArray(list) ? list : []
}

// 미리보기 URL 해제 (동영상은 preview 없음)
const revokePreviews = list => list.forEach(({ preview }) => preview && URL.revokeObjectURL(preview))

// 템플릿 목록 정규화
const normalizeTemplates = rawList =>
  rawList.map(item => ({
    id: item.id,
    name: item.question ?? '',
    image: item.answer ?? ''
  }))

//* 템플릿 아이템 박스
const TemplateItemBox = ({ template, selected, onClick }) => (
  <Box
    onClick={onClick}
    role='button'
    tabIndex={0}
    onKeyDown={e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        onClick?.()
      }
    }}
    sx={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      cursor: 'pointer',
      gap: 2,
      '&:hover > :last-of-type': { color: 'primary.main' },
      ...(selected && {
        '& .template-border-overlay': { opacity: 1 },
        '& .template-selected-overlay': { opacity: 0.2 },
        '& > :last-of-type': { color: 'primary.main' }
      })
    }}
  >
    <Box
      className='template-img-wrap'
      sx={{
        position: 'relative',
        width: 148,
        height: 148,
        borderRadius: '6px',
        overflow: 'hidden',
        flexShrink: 0,
        '& .template-border-overlay': { opacity: 0 },
        '&:hover .template-border-overlay': { opacity: 1 }
      }}
    >
      <Box
        component='img'
        src={template.image}
        alt={template.name}
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          backgroundColor: 'secondary.lightOpacity'
        }}
      />
      <Box
        className='template-border-overlay'
        sx={{
          position: 'absolute',
          inset: 0,
          borderRadius: '6px',
          border: '2px solid',
          borderColor: 'primary.main',
          pointerEvents: 'none',
          zIndex: 2
        }}
      />
    </Box>
    <Typography variant='body2' color='text.primary' textAlign='center' sx={{ width: '100%' }} noWrap>
      {template.name}
    </Typography>
  </Box>
)

//* 즉시 보내기 썸네일 (이미지/동영상)
const ImmediateUploadedThumbnail = ({ file, preview, isVideo, onRemove }) => (
  <Box
    sx={{
      position: 'relative',
      width: 115,
      height: 115,
      borderRadius: '6px',
      overflow: 'hidden',
      flexShrink: 0,
      backgroundColor: 'secondary.lightOpacity'
    }}
  >
    {isVideo ? (
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.secondary'
        }}
      >
        <i className='tabler-video' style={{ fontSize: 32 }} />
        <Typography variant='caption' sx={{ mt: 0.5, px: 1 }} noWrap>
          {file.name}
        </Typography>
      </Box>
    ) : (
      <Box
        component='img'
        src={preview}
        alt={file.name}
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    )}
    <IconButton
      size='small'
      onClick={onRemove}
      sx={{
        position: 'absolute',
        top: 4,
        right: 4,
        backgroundColor: 'customColors.inputBorder',
        color: 'white',
        '&:hover': { backgroundColor: 'customColors.inputBorderHover' }
      }}
    >
      <i className='tabler-x' style={{ fontSize: 16 }} />
    </IconButton>
  </Box>
)

// ---------------------------------------------------------------------------
// 메인 컴포넌트
// ---------------------------------------------------------------------------
export const FileSendDialog = ({ isOpen, onClose, brandId, chatRoomId, channelName = '' }) => {
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const loginId = useSelector(state => state.userInfo?.info?.loginId ?? state.userInfo?.info?.id ?? '')
  const [tabValue, setTabValue] = useState('immediate')
  const [imageDescription, setImageDescription] = useState('')
  const [templateList, setTemplateList] = useState([])
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [sending, setSending] = useState(false)
  const fileInputRef = useRef(null)
  const { alertOpen, alertMessage, showAlert, closeAlert } = useAlert()
  const { handleSubmit, reset } = useForm({ defaultValues: DEFAULT_VALUES })

  const allowVideo = !CHANNELS_NO_VIDEO.includes(channelName)

  const resetDialogState = () => {
    reset(DEFAULT_VALUES)
    setSelectedTemplate(null)
    setUploadedFiles(prev => {
      revokePreviews(prev)
      return []
    })
  }

  // 템플릿 목록 조회
  useEffect(() => {
    if (!isOpen || !brandId) {
      setTemplateList([])
      setSelectedTemplate(null)
      setUploadedFiles(prev => {
        revokePreviews(prev)
        return []
      })
      return
    }
    const controller = new AbortController()
    setTemplatesLoading(true)
    api
      .chatRoomTab()
      .getImageTemplates({ sendData: { brandId, ...IMAGE_TEMPLATE_PARAMS } })
      .then(res => {
        if (controller.signal.aborted) return
        setTemplateList(normalizeTemplates(getTemplateListFromRes(res)))
      })
      .catch(() => {
        if (!controller.signal.aborted) setTemplateList([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setTemplatesLoading(false)
      })
    return () => controller.abort()
  }, [isOpen, brandId])

  const handleClose = () => {
    resetDialogState()
    onClose()
  }

  //* 즉시 보내기 파일 변경 핸들러 (알림 우선순위: 1. 최대 개수 2. 확장자 3. 용량)
  const handleImmediateFileChange = e => {
    const files = e.target.files
    if (!files?.length) return

    const fileList = Array.from(files)
    const currentCount = uploadedFiles.length
    const currentTotalSize = uploadedFiles.reduce((sum, { file }) => sum + (file?.size ?? 0), 0)

    // 1. 최대 개수
    if (currentCount >= MAX_FILES) {
      showAlert({
        title: '업로드 제한',
        message: `사진과 동영상은 합쳐서 최대 ${MAX_FILES}개까지 업로드할 수 있습니다.`
      })
      e.target.value = ''
      return
    }
    const remaining = MAX_FILES - currentCount
    if (fileList.length > remaining) {
      showAlert({
        message: `최대 개수 ${MAX_FILES}개를 초과하였습니다.`
      })
      e.target.value = ''
      return
    }

    const allowedImage = f => isAllowedImage(f)
    const allowedVideo = f => allowVideo && isAllowedVideo(f)
    const allowedFile = f => allowedImage(f) || allowedVideo(f)
    const toProcess = fileList.filter(allowedFile)
    const rejected = fileList.filter(f => !allowedFile(f))

    // 2. 확장자 (지원하지 않는 파일 또는 채널에서 동영상 불가)
    if (rejected.length > 0) {
      const fileName = rejected[0]?.name ?? '선택한 파일'
      showAlert({
        message: `파일 형식 또는 파일 확장자명이 잘못되어\n'${fileName}'\n파일을 열 수 없습니다.`
      })

      e.target.value = ''
      return
    }

    // 3. 용량 (개별 파일 + 전체 200MB)
    const added = []
    let addedSize = 0
    for (let i = 0; i < toProcess.length; i++) {
      const file = toProcess[i]
      const isVideo = isAllowedVideo(file)
      const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE
      if (file.size > maxSize) {
        showAlert({
          message: isVideo
            ? `'${file.name}'
            비디오 파일 최대 옹량 20MB를 초과하였습니다.`
            : `'${file.name}'
            이미지 파일 최대 용량 5MB를 초과하였습니다.`
        })
        e.target.value = ''
        return
      }
      const wouldBeTotal = currentTotalSize + addedSize + file.size
      if (wouldBeTotal > MAX_TOTAL_SIZE) {
        showAlert({
          message: `이미지 및 동영상 업로드 시 총용량은 최대 200MB까지 가능합니다.\n파일 크기를 확인 후 업로드해 주세요.`
        })
        e.target.value = ''
        return
      }
      added.push({ file, preview: isVideo ? '' : URL.createObjectURL(file), isVideo })
      addedSize += file.size
    }

    setUploadedFiles(prev => [...prev, ...added])
    e.target.value = ''
  }

  //* 업로드 썸네일 제거 핸들러
  const removeUploadedFile = index => {
    setUploadedFiles(prev => {
      const next = [...prev]
      if (next[index].preview) URL.revokeObjectURL(next[index].preview)
      next.splice(index, 1)
      return next
    })
  }

  //* 전송 핸들러
  const onSubmit = async () => {
    if (tabValue === 'template' && selectedTemplate && chatRoomId != null && agentId != null) {
      setSending(true)
      try {
        const res = await api.chatRoomTab().postSendImageChatMessage({
          sendData: {
            agentId: Number(agentId),
            chatRoomId: Number(chatRoomId),
            imgName: selectedTemplate.name,
            message: '',
            url: selectedTemplate.image
          }
        })
        const code = res?.data?.code
        if (code != null && code < 0) {
          showAlert({
            message: res?.data?.message ?? '이미지 전송에 실패했습니다.'
          })
        } else {
          resetDialogState()
          onClose()
        }
      } catch (err) {
        console.error(err)
      } finally {
        setSending(false)
      }
      return
    }

    if (
      tabValue === 'immediate' &&
      uploadedFiles.length > 0 &&
      chatRoomId != null &&
      agentId != null &&
      brandId != null
    ) {
      setSending(true)
      try {
        const formData = new FormData()
        uploadedFiles.forEach(({ file }) => formData.append('files', file))
        formData.append('brandId', String(brandId))
        formData.append('agentId', String(agentId))
        formData.append('chatRoomId', String(chatRoomId))
        formData.append('loginId', String(loginId))
        const res = await api.chatRoomTab().postSendMultiFile({ sendData: formData })
        const code = res?.data?.code
        if (code != null && code < 0) {
          showAlert({
            title: '전송 실패',
            message: res?.data?.message ?? '파일 전송에 실패했습니다.'
          })
        } else {
          resetDialogState()
          onClose()
        }
      } catch (err) {
        console.error(err)
        showAlert({
          title: '전송 실패',
          message: err?.response?.data?.message ?? err?.message ?? '파일 전송에 실패했습니다.'
        })
      } finally {
        setSending(false)
      }
      return
    }

    resetDialogState()
    onClose()
  }

  //* 이미지 템플릿 검색 쿼리
  const searchQuery = (imageDescription ?? '').trim().toLowerCase()
  const filteredTemplateList = searchQuery
    ? templateList.filter(t => (t.name ?? '').toLowerCase().includes(searchQuery))
    : templateList

  //* 전송 가능 여부
  const canSubmit =
    tabValue === 'template'
      ? !!selectedTemplate
      : uploadedFiles.length > 0 && tabValue === 'immediate'
        ? uploadedFiles.length > 0
        : false

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth PaperProps={{ sx: { width: 720, maxWidth: 720 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 6, paddingBottom: 0 }}>
        <Typography variant='h5'>파일 전송</Typography>
        <IconButton size='small' onClick={onClose}>
          <i className='tabler-x' style={{ fontSize: 24, color: 'var(--mui-palette-secondary-main)' }} />
        </IconButton>
      </Box>

      <TabContext value={tabValue}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <CustomTabList pill='true' value={tabValue} onChange={(e, v) => setTabValue(v)} aria-label='파일 전송 탭'>
                <Tab value='immediate' label='즉시 보내기' />
                <Tab value='template' label='이미지 템플릿' />
              </CustomTabList>

              <Box sx={CONTENT_BOX_SX}>
                {/* 즉시 보내기 */}
                <TabPanel value='immediate' sx={{ height: '100%', overflow: 'hidden', p: '15px' }}>
                  <Box
                    sx={{
                      width: '100%',
                      minWidth: 0,
                      height: '100%',
                      overflow: 'hidden',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type='file'
                      accept={
                        allowVideo
                          ? 'image/jpeg,image/jpg,image/png,image/gif,video/mp4,video/quicktime'
                          : 'image/jpeg,image/jpg,image/png,image/gif'
                      }
                      multiple
                      style={{ display: 'none' }}
                      onChange={handleImmediateFileChange}
                    />
                    {uploadedFiles.length === 0 ? (
                      <Box sx={{ ...CENTER_FLEX_SX, flexDirection: 'column', gap: 4 }}>
                        <Button
                          variant='outlined'
                          color='primary'
                          size='small'
                          onClick={() => fileInputRef.current?.click()}
                          startIcon={<i className='tabler-photo' style={{ fontSize: 14 }} />}
                        >
                          {allowVideo ? '이미지/동영상 등록' : '이미지 등록'}
                        </Button>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                          <Typography variant='body2' color='text.secondary' textAlign='center'>
                            1회 업로드 가능 이미지+동영상 {MAX_FILES}개 (개별 파일 용량: 이미지 5MB / 동영상 20MB)
                          </Typography>
                          <Typography variant='body2' color='text.secondary' textAlign='center'>
                            업로드 가능 확장자명: JPG, PNG, GIF
                            {allowVideo ? ', MP4, MOV' : ''}
                          </Typography>
                        </Box>
                      </Box>
                    ) : (
                      <Grid container spacing={6} sx={{ display: 'flex', flexDirection: 'column' }}>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: '15px', alignItems: 'flex-start' }}>
                          {uploadedFiles.map((item, index) => (
                            <ImmediateUploadedThumbnail
                              key={`${item.file.name}-${index}`}
                              file={item.file}
                              preview={item.preview}
                              isVideo={item.isVideo}
                              onRemove={() => removeUploadedFile(index)}
                            />
                          ))}
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <Button
                            variant='outlined'
                            color='primary'
                            size='small'
                            onClick={() => fileInputRef.current?.click()}
                            startIcon={<i className='tabler-plus' style={{ fontSize: 14 }} />}
                            disabled={uploadedFiles.length >= MAX_FILES}
                          >
                            {allowVideo ? '사진·동영상 추가' : '이미지 추가'}
                          </Button>
                        </Box>
                      </Grid>
                    )}
                  </Box>
                </TabPanel>

                {/* 이미지 템플릿 */}
                <TabPanel
                  value='template'
                  sx={{ height: '100%', overflow: 'hidden', p: 0, display: 'flex', flexDirection: 'column' }}
                >
                  <Grid container spacing={2} sx={{ width: '100%', minWidth: 0, flexShrink: 0, p: 4 }}>
                    <CustomTextField
                      value={imageDescription}
                      onChange={e => setImageDescription(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          e.stopPropagation()
                        }
                      }}
                      placeholder='이미지 템플릿 이름을 검색해 주세요.'
                      fullWidth
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position='start'>
                            <i className='tabler-search' style={{ color: 'var(--mui-palette-text-secondary)' }} />
                          </InputAdornment>
                        )
                      }}
                    />
                  </Grid>
                  <Grid
                    container
                    spacing={2}
                    sx={{
                      width: '100%',
                      minWidth: 0,
                      flexShrink: 0,
                      px: 4,
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 2
                    }}
                  >
                    {filteredTemplateList.map(template => (
                      <Grid size={12} key={template.id}>
                        <TemplateItemBox
                          template={template}
                          selected={selectedTemplate?.id === template.id}
                          onClick={() => setSelectedTemplate(template)}
                        />
                      </Grid>
                    ))}
                  </Grid>
                  {templatesLoading && (
                    <Grid size={12} sx={{ ...CENTER_FLEX_SX, py: 6 }}>
                      <Typography variant='body2' color='text.secondary'>
                        이미지 템플릿을 불러오는 중...
                      </Typography>
                    </Grid>
                  )}
                  {!templatesLoading && templateList.length === 0 && (
                    <Grid size={12} sx={CENTER_FLEX_SX}>
                      <NoContentCard
                        message='이미지 템플릿이 없습니다.'
                        icon='tabler-mood-empty'
                        fullWidth
                        shadow={false}
                      />
                    </Grid>
                  )}
                  {!templatesLoading && templateList.length > 0 && filteredTemplateList.length === 0 && (
                    <Grid size={12} sx={CENTER_FLEX_SX}>
                      <NoContentCard message='검색 결과가 없습니다.' fullWidth shadow={false} />
                    </Grid>
                  )}
                </TabPanel>
              </Box>
            </Grid>

            <Box sx={{ display: 'flex', gap: 2, mt: 6 }}>
              <Button type='button' variant='tonal' color='secondary' onClick={handleClose} sx={{ flex: 1 }}>
                취소
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='primary'
                sx={{ flex: 1 }}
                disabled={sending || !canSubmit}
              >
                {sending ? '전송 중...' : '보내기'}
              </Button>
            </Box>
          </DialogContent>
        </form>
      </TabContext>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        callbackAlertEvent={closeAlert}
      />
    </Dialog>
  )
}
