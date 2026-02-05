'use client'

import { useState, useEffect } from 'react'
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

const defaultValues = {
  imageDescription: ''
}

const getTemplateListFromRes = res => {
  const raw = res?.data
  const list = raw?.data ?? raw?.content ?? raw ?? []
  return Array.isArray(list) ? list : []
}

const TemplateItemBox = ({ template, selected, onClick }) => {
  return (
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
        '&:hover > :last-of-type': {
          color: 'primary.main'
        },
        ...(selected && {
          '& .template-border-overlay': {
            opacity: 1
          },
          '& .template-selected-overlay': {
            opacity: 0.2
          },
          '& > :last-of-type': {
            color: 'primary.main'
          }
        })
      }}
    >
      <Box
        className='template-img-wrap'
        sx={{
          position: 'relative',
          width: '148px',
          height: '148px',
          borderRadius: '6px',
          overflow: 'hidden',
          flexShrink: 0,
          '& .template-border-overlay': {
            opacity: 0
          },
          '&:hover .template-border-overlay': {
            opacity: 1
          }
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
          className='template-selected-overlay'
          sx={{
            position: 'absolute',
            inset: 0,
            borderRadius: '6px',
            backgroundColor: 'primary.main',
            opacity: 0,
            pointerEvents: 'none',
            zIndex: 1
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
}

const IMAGE_TEMPLATE_PARAMS = {
  types: 'IMAGE',
  searchData: '',
  searchType: 'QUESTION',
  displayStatus: 'SHOW',
  page: 1,
  size: 8
}

export const FileSendDialog = ({ isOpen, onClose, brandId, chatRoomId }) => {
  const agentId = useSelector(state => state.userInfo?.info?.agentId)
  const [tabValue, setTabValue] = useState('immediate')
  const [imageDescription, setImageDescription] = useState('')
  const [templateList, setTemplateList] = useState([])
  const [templatesLoading, setTemplatesLoading] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [sending, setSending] = useState(false)
  const { handleSubmit, reset } = useForm({
    defaultValues
  })

  useEffect(() => {
    if (!isOpen || !brandId) {
      setTemplateList([])
      setSelectedTemplate(null)
      return
    }
    const controller = new AbortController()
    setTemplatesLoading(true)
    api
      .chatRoomTab()
      .getImageTemplates({
        sendData: { brandId, ...IMAGE_TEMPLATE_PARAMS }
      })
      .then(res => {
        if (controller.signal.aborted) return
        const rawList = getTemplateListFromRes(res)
        setTemplateList(
          rawList.map(item => ({
            id: item.id,
            name: item.question ?? '',
            image: item.answer ?? ''
          }))
        )
      })
      .catch(() => {
        if (!controller.signal.aborted) setTemplateList([])
      })
      .finally(() => {
        if (!controller.signal.aborted) setTemplatesLoading(false)
      })
    return () => controller.abort()
  }, [isOpen, brandId])

  const onSubmit = async data => {
    if (tabValue === 'template' && selectedTemplate && chatRoomId != null && agentId != null) {
      setSending(true)
      try {
        await api.chatRoomTab().postSendImageChatMessage({
          sendData: {
            agentId: Number(agentId),
            chatRoomId: Number(chatRoomId),
            imgName: selectedTemplate.name,
            message: '',
            url: selectedTemplate.image
          }
        })
        reset(defaultValues)
        setSelectedTemplate(null)
        onClose()
      } catch (err) {
        console.error(err)
      } finally {
        setSending(false)
      }
      return
    }
    reset(defaultValues)
    setSelectedTemplate(null)
    onClose()
  }

  const handleClose = () => {
    reset(defaultValues)
    setSelectedTemplate(null)
    onClose()
  }

  const handleChange = (event, newValue) => {
    setTabValue(newValue)
  }

  const searchQuery = (imageDescription ?? '').trim().toLowerCase()
  const filteredTemplateList = searchQuery
    ? templateList.filter(t => (t.name ?? '').toLowerCase().includes(searchQuery))
    : templateList

  return (
    <Dialog open={isOpen} onClose={onClose} fullWidth PaperProps={{ sx: { width: '720px', maxWidth: '720px' } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 6, paddingBottom: 0 }}>
        <Typography variant='h5'>파일 전송</Typography>
        <IconButton size='small' onClick={onClose}>
          <i className='tabler-x' style={{ fontSize: '24px', color: 'secondary.main' }} />
        </IconButton>
      </Box>
      <TabContext value={tabValue}>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Grid container spacing={2}>
              <CustomTabList pill='true' value={tabValue} onChange={handleChange} aria-label='파일 전송 탭'>
                <Tab value='immediate' label='즉시 보내기' />
                <Tab value='template' label='이미지 템플릿' />
              </CustomTabList>
              <Box
                sx={{
                  border: 1,
                  borderColor: 'customColors.inputBorder',
                  borderRadius: '6px',
                  width: '100%',
                  minWidth: 0,
                  height: '500px',
                  overflowY: 'auto',
                  overflowX: 'hidden'
                }}
              >
                <TabPanel value='immediate' sx={{ height: '100%', overflow: 'auto', p: 0 }}>
                  <Box sx={{ width: '100%', minWidth: 0, height: '100%', overflow: 'hidden', p: 2 }}>
                    이미지 탭 컨텐츠 (드래그 앤 드롭 또는 선택 영역)
                  </Box>
                </TabPanel>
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
                      gap: '16px'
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
                    <Grid
                      size={12}
                      sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 6 }}
                    >
                      <Typography variant='body2' color='text.secondary'>
                        이미지 템플릿을 불러오는 중...
                      </Typography>
                    </Grid>
                  )}
                  {!templatesLoading && templateList.length === 0 && (
                    <Grid
                      size={12}
                      sx={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <NoContentCard
                        message='이미지 템플릿이 없습니다.'
                        icon='tabler-mood-empty'
                        fullWidth
                        shadow={false}
                      />
                    </Grid>
                  )}
                  {!templatesLoading && templateList.length > 0 && filteredTemplateList.length === 0 && (
                    <Grid
                      size={12}
                      sx={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    >
                      <NoContentCard message='검색 결과가 없습니다.' fullWidth shadow={false} />
                    </Grid>
                  )}
                </TabPanel>
              </Box>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4, mt: 6 }}>
              <Button type='button' variant='tonal' color='secondary' onClick={handleClose} sx={{ width: '100%' }}>
                취소
              </Button>
              <Button
                type='submit'
                variant='contained'
                color='primary'
                sx={{ width: '100%' }}
                disabled={sending || !selectedTemplate}
              >
                {sending ? '전송 중...' : '보내기'}
              </Button>
            </Box>
          </DialogContent>
        </form>
      </TabContext>
    </Dialog>
  )
}
