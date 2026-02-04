'use client'

import { useState } from 'react'

import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import TextField from '@mui/material/TextField'
import Grid from '@mui/material/Grid'
import Accordion from '@mui/material/Accordion'
import AccordionSummary from '@mui/material/AccordionSummary'
import AccordionDetails from '@mui/material/AccordionDetails'
import Chip from '@mui/material/Chip'
import IconButton from '@mui/material/IconButton'
import Divider from '@mui/material/Divider'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'
import DOMPurify from 'dompurify'

import {
  getCustomerInfoDirect,
  getProductInfoDirect,
  getConsultHistoryDirect,
  getSalesProductInfoDirect,
  getSttinfoselectDirect
} from '@/api/externalApiDirect'

import formatAiContent from '@/app/(dashboard)/himartapi/utils/formatAiContent'

// API 설정 구성 - externalApiDirect 사용 (직접 호출)
const API_CONFIGS = [
  {
    id: 'customerInfo',
    name: '고객조회',
    description: '고객 정보를 조회합니다',
    apiFunction: getCustomerInfoDirect,
    params: [{ key: 'CUST_ID', label: 'CUST_ID', defaultValue: '110190126', placeholder: '예: 110190126' }],
    category: 'LIST'
  },
  {
    id: 'productInfo',
    name: '오프라인 상품 혜택 정보',
    description: '오프라인 상품 혜택 정보를 조회합니다',
    apiFunction: getProductInfoDirect,
    params: [
      { key: 'BRCH_ID', label: 'BRCH_ID', defaultValue: 'A6123E', placeholder: '예: A6123E' },
      { key: 'PRD_ID', label: 'PRD_ID', defaultValue: '0000138610', placeholder: '예: 0000138610' }
    ],
    category: 'LIST'
  },
  {
    id: 'consultHistory',
    name: '상담이력조회',
    description: '고객의 상담 이력을 조회합니다',
    apiFunction: getConsultHistoryDirect,
    params: [{ key: 'CUST_ID', label: 'CUST_ID', defaultValue: '110047167', placeholder: '예: 110047167' }],
    category: 'LIST'
  },
  {
    id: 'salesProduct',
    name: '세일즈툴 상품정보',
    description: '세일즈툴 상품 정보를 조회합니다',
    apiFunction: getSalesProductInfoDirect,
    params: [{ key: 'PRD_ID', label: 'PRD_ID', defaultValue: '0005421511', placeholder: '예: 0005421511' }],
    category: 'LIST'
  },
  {
    id: 'sttInfo',
    name: 'STT상담상세조회',
    description: 'STT 상담 상세 정보를 조회합니다',
    apiFunction: getSttinfoselectDirect,
    params: [
      {
        key: 'CALL_ID',
        label: 'CALL_ID',
        defaultValue: '2024052915224283082006',
        placeholder: '예: 2024052915224283082006'
      }
    ],
    category: 'LIST'
  }
]

export default function HimartApiTestPage() {
  const [externalApiLoading, setExternalApiLoading] = useState({})
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)
  const [errorDetailsOpen, setErrorDetailsOpen] = useState(false)
  const [paramValues, setParamValues] = useState(() => {
    const initialParams = {}
    API_CONFIGS.forEach(config => {
      initialParams[config.id] = {}
      config.params.forEach(param => {
        initialParams[config.id][param.key] = param.defaultValue
      })
    })
    return initialParams
  })

  const [expandedApi, setExpandedApi] = useState(null)
  const [keepHistory, setKeepHistory] = useState(false)

  const handleParamChange = (apiId, paramKey, value) => {
    setParamValues(prev => ({
      ...prev,
      [apiId]: {
        ...prev[apiId],
        [paramKey]: value
      }
    }))
  }

  const handleExternalApiCall = async apiConfig => {
    const { id, name, apiFunction } = apiConfig
    setExternalApiLoading(prev => ({ ...prev, [id]: true }))
    setError(null)
    setErrorDetailsOpen(false)

    try {
      const params = apiConfig.params.map(param => paramValues[id][param.key])
      const startTime = Date.now()
      const data = await apiFunction(...params)
      const endTime = Date.now()
      const duration = endTime - startTime

      const newResult = {
        id: Date.now(),
        apiName: name,
        apiId: id,
        data,
        params: { ...paramValues[id] },
        timestamp: new Date().toLocaleString('ko-KR'),
        duration,
        success: true
      }

      if (keepHistory) {
        setResults(prev => [newResult, ...prev])
      } else {
        setResults([newResult])
      }
    } catch (err) {
      const userMessage = err?.userMessage || err?.message || '요청 처리 중 오류가 발생했습니다.'
      const debug = err?.__debug || null

      setError({ apiName: name, message: userMessage, debug })

      const newError = {
        id: Date.now(),
        apiName: name,
        apiId: id,
        error: userMessage,
        debug,
        params: { ...paramValues[id] },
        timestamp: new Date().toLocaleString('ko-KR'),
        success: false
      }

      if (keepHistory) {
        setResults(prev => [newError, ...prev])
      } else {
        setResults([newError])
      }
    } finally {
      setExternalApiLoading(prev => ({ ...prev, [id]: false }))
    }
  }

  const handleDeleteResult = resultId => {
    setResults(prev => prev.filter(r => r.id !== resultId))
  }

  const extractAiCnttFromResult = (result, idx = 0) => {
    if (!result || !result.data) return null
    const d = result.data
    if (Array.isArray(d.aiContents) && d.aiContents[idx] && d.aiContents[idx].AI_CNTT) {
      return d.aiContents[idx].AI_CNTT
    }
    if (d.AI_CNTT) return d.AI_CNTT
    if (d.DATA) {
      if (Array.isArray(d.DATA.aiContents) && d.DATA.aiContents[idx] && d.DATA.aiContents[idx].AI_CNTT) {
        return d.DATA.aiContents[idx].AI_CNTT
      }
      if (d.DATA.AI_CNTT) return d.DATA.AI_CNTT
    }
    try {
      const str = JSON.stringify(d)
      const m = str.match(/"AI_CNTT"\s*:\s*"([^"]*)"/)
      if (m && m[1]) return m[1]
    } catch (e) {}
    return null
  }

  const handleOpenAiForResult = (result, idx = 0) => {
    const aiCntt = extractAiCnttFromResult(result, idx)
    if (aiCntt) {
      handleOpenAiModal(aiCntt, idx)
    } else {
      window.alert('내용이 없습니다.')
    }
  }

  const handleOpenAiModal = (aiCntt, idx = 0) => {
    const html = formatAiContent(aiCntt)
    const safeHtml = DOMPurify.sanitize(html)
    try {
      const doc = `<!doctype html><html><head><meta charset="utf-8"><title>AI 내용 ${idx + 1}</title></head><body>${safeHtml}</body></html>`
      const features = 'width=800,height=600,left=200,top=200,toolbar=no,menubar=no,scrollbars=yes,resizable=yes'
      const win = window.open('', 'aiPopup', features)
      if (!win) {
        window.alert('팝업이 차단되었습니다. 브라우저 설정을 확인하세요.')
        return
      }
      try {
        win.opener = null
      } catch (e) {}
      try {
        win.document.open()
        win.document.write(doc)
        win.document.close()
        try {
          win.focus()
        } catch (e) {}
      } catch (writeErr) {
        try {
          const blob = new Blob([doc], { type: 'text/html' })
          const url = URL.createObjectURL(blob)
          win.location.href = url
          setTimeout(() => URL.revokeObjectURL(url), 2000)
        } catch (blobErr) {
          window.alert('새 창을 열 수 없습니다.')
          try {
            win.close()
          } catch (e) {}
        }
      }
    } catch (e) {
      window.alert('새 창을 열 수 없습니다.')
    }
  }

  const handleClearResults = () => {
    setResults([])
    setError(null)
  }

  const groupedConfigs = API_CONFIGS.reduce((acc, config) => {
    if (!acc[config.category]) acc[config.category] = []
    acc[config.category].push(config)
    return acc
  }, {})

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, justifySelf: 'center', alignSelf: 'start' }}>
      <Box sx={{ textAlign: 'center', mb: 3 }}>
        <Typography variant='h4' sx={{ mb: 2 }}>
          Himart Api Test
        </Typography>
        <Alert severity='info' sx={{ mb: 0 }}>
          tess.himart.co.kr 로 cross-origin 직접 호출 (프록시 없음).
        </Alert>
      </Box>
      {error ? (
        <Box sx={{ mb: 3 }}>
          <Alert severity='error' onClose={() => setError(null)}>
            <strong>{error.apiName} 실패:</strong> {error.message}
          </Alert>

          {error?.debug && (
            <Accordion
              expanded={errorDetailsOpen}
              onChange={(e, expanded) => setErrorDetailsOpen(expanded)}
              sx={{ mt: 1 }}
            >
              <AccordionSummary>
                <Typography variant='body2' sx={{ fontWeight: 600 }}>
                  오류 상세
                </Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant='caption' color='text.secondary' sx={{ display: 'block', mb: 1 }}>
                  아래 정보는 브라우저/환경에 따라 일부 값이 비어 있을 수 있습니다.
                </Typography>
                <Box
                  component='pre'
                  sx={{
                    p: 2,
                    bgcolor: 'action.hover',
                    borderRadius: 1,
                    overflow: 'auto',
                    maxHeight: 260,
                    fontSize: '0.75rem'
                  }}
                >
                  {JSON.stringify(error.debug, null, 2)}
                </Box>
              </AccordionDetails>
            </Accordion>
          )}
        </Box>
      ) : null}
      <Grid container spacing={3}>
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant='h6' gutterBottom>
                API 목록
              </Typography>

              {Object.entries(groupedConfigs).map(([category, configs]) => (
                <Box key={category} sx={{ mb: 2 }}>
                  <Typography variant='subtitle2' color='primary' sx={{ mb: 1 }}>
                    {category}
                  </Typography>

                  {configs.map(config => (
                    <Accordion
                      key={config.id}
                      expanded={expandedApi === config.id}
                      onChange={(e, isExpanded) => setExpandedApi(isExpanded ? config.id : null)}
                      sx={{ mb: 1 }}
                    >
                      <AccordionSummary>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                          <Typography variant='body1' sx={{ flexGrow: 1 }}>
                            {config.name}
                          </Typography>
                          {externalApiLoading[config.id] && <Chip label='로딩중' size='small' color='primary' />}
                        </Box>
                      </AccordionSummary>
                      <AccordionDetails>
                        <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                          {config.description}
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {config.params.map(param => (
                            <TextField
                              key={param.key}
                              label={param.label}
                              size='small'
                              fullWidth
                              value={paramValues[config.id]?.[param.key] || ''}
                              onChange={e => handleParamChange(config.id, param.key, e.target.value)}
                              placeholder={param.placeholder}
                            />
                          ))}

                          <Button
                            variant='contained'
                            color='primary'
                            onClick={() => handleExternalApiCall(config)}
                            disabled={externalApiLoading[config.id]}
                            fullWidth
                          >
                            {externalApiLoading[config.id] ? '호출 중...' : '호출하기'}
                          </Button>
                        </Box>
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant='h6'>호출 결과 ({results.length})</Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <FormControlLabel
                    control={
                      <Switch size='small' checked={keepHistory} onChange={e => setKeepHistory(e.target.checked)} />
                    }
                    label='히스토리'
                  />
                  <Button size='small' color='error' onClick={handleClearResults} disabled={results.length === 0}>
                    전체 삭제
                  </Button>
                </Box>
              </Box>

              {results.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography variant='body2' color='text.secondary'>
                    API를 호출하면 결과가 여기에 표시됩니다
                  </Typography>
                </Box>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxHeight: '70vh', overflow: 'auto' }}>
                  {results.map(result => (
                    <Card key={result.id} variant='outlined'>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                          <Box>
                            <Typography variant='subtitle1' color={result.success ? 'primary' : 'error'}>
                              {result.apiName}
                              <Chip
                                label={result.success ? '성공' : '실패'}
                                size='small'
                                color={result.success ? 'success' : 'error'}
                                sx={{ ml: 1 }}
                              />
                            </Typography>
                            <Typography variant='caption' color='text.secondary'>
                              {result.timestamp}
                              {result.duration && ` · ${result.duration}ms`}
                            </Typography>
                          </Box>
                          <IconButton size='small' onClick={() => handleDeleteResult(result.id)}>
                            <i className='tabler-x' />
                          </IconButton>
                        </Box>

                        <Box sx={{ mb: 1 }}>
                          <Typography variant='caption' color='text.secondary'>
                            파라미터:
                          </Typography>
                          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>
                            {Object.entries(result.params).map(([key, value]) => (
                              <Chip key={key} label={`${key}: ${value}`} size='small' variant='outlined' />
                            ))}
                          </Box>
                        </Box>

                        <Divider sx={{ my: 1 }} />

                        <Box
                          component='pre'
                          sx={{
                            backgroundColor: result.success ? '#f5f5f5' : '#ffebee',
                            padding: 2,
                            borderRadius: 1,
                            overflow: 'auto',
                            maxHeight: '300px',
                            fontSize: '0.75rem'
                          }}
                        >
                          {result.success ? JSON.stringify(result.data, null, 2) : `Error: ${result.error}`}
                        </Box>

                        {result.apiId === 'salesProduct' && result.success && result.data && (
                          <Box sx={{ mt: 1, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                            {Array.isArray(result.data.aiContents) && result.data.aiContents.length > 0 ? (
                              result.data.aiContents.map((item, idx) => (
                                <Button
                                  key={idx}
                                  size='small'
                                  variant='outlined'
                                  onClick={() => handleOpenAiForResult(result, idx)}
                                >
                                  변환 {idx + 1}
                                </Button>
                              ))
                            ) : (
                              <Button size='small' variant='outlined' onClick={() => handleOpenAiForResult(result)}>
                                변환
                              </Button>
                            )}
                          </Box>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}
