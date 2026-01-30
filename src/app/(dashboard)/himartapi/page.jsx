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
import formatAiContent from './utils/formatAiContent'
import DOMPurify from 'dompurify'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

import {
  getCustomerInfo,
  getProductInfo,
  getConsultHistory,
  getSalesProductInfo,
  getSttinfoselect
} from '@/api/externalApi'

// API 설정 구성 - 새로운 API 추가 시 여기에만 추가하면 됨
const API_CONFIGS = [
  {
    id: 'customerInfo',
    name: '고객조회',
    description: '고객 정보를 조회합니다',
    apiFunction: getCustomerInfo,
    params: [{ key: 'CUST_ID', label: 'CUST_ID', defaultValue: '110190126', placeholder: '예: 110190126' }],
    category: 'LIST'
  },
  {
    id: 'productInfo',
    name: '오프라인 상품 혜택 정보',
    description: '오프라인 상품 혜택 정보를 조회합니다',
    apiFunction: getProductInfo,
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
    apiFunction: getConsultHistory,
    params: [{ key: 'CUST_ID', label: 'CUST_ID', defaultValue: '110047167', placeholder: '예: 110047167' }],
    category: 'LIST'
  },
  {
    id: 'salesProduct',
    name: '세일즈툴 상품정보',
    description: '세일즈툴 상품 정보를 조회합니다',
    apiFunction: getSalesProductInfo,
    params: [{ key: 'PRD_ID', label: 'PRD_ID', defaultValue: '0005421511', placeholder: '예: 0005421511' }],
    category: 'LIST'
  },
  {
    id: 'sttInfo',
    name: 'STT상담상세조회',
    description: 'STT 상담 상세 정보를 조회합니다',
    apiFunction: getSttinfoselect,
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

export default function HimartapiPage() {
  const [externalApiLoading, setExternalApiLoading] = useState({})
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)
  const [paramValues, setParamValues] = useState(() => {
    // 초기 파라미터 값 설정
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

  // 파라미터 값 변경 핸들러
  const handleParamChange = (apiId, paramKey, value) => {
    setParamValues(prev => ({
      ...prev,
      [apiId]: {
        ...prev[apiId],
        [paramKey]: value
      }
    }))
  }

  // 외부 API 호출 핸들러
  const handleExternalApiCall = async apiConfig => {
    const { id, name, apiFunction } = apiConfig
    setExternalApiLoading(prev => ({ ...prev, [id]: true }))
    setError(null)

    try {
      // 파라미터 값들을 배열로 변환
      const params = apiConfig.params.map(param => paramValues[id][param.key])
      const startTime = Date.now()

      const data = await apiFunction(...params)
      const endTime = Date.now()
      const duration = endTime - startTime

      console.log(`=== ${name} 성공 ===`)
      console.log('응답 데이터:', data)

      // 히스토리 토글에 따라 결과를 누적하거나 현재 호출만 표시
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
      console.error(`=== ${name} 실패 ===`)
      console.error('에러:', err)

      setError({ apiName: name, message: err.message })

      // 에러 결과도 히스토리 토글에 따라 처리
      const newError = {
        id: Date.now(),
        apiName: name,
        apiId: id,
        error: err.message,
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

  // 결과 삭제
  const handleDeleteResult = resultId => {
    setResults(prev => prev.filter(r => r.id !== resultId))
  }

  // 결과 객체에서 AI_CNTT를 추출하는 유틸
  const extractAiCnttFromResult = (result, idx = 0) => {
    if (!result || !result.data) return null
    const d = result.data

    // 일반적인 위치들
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
    // 깊은 검색: 첫 번째 AI_CNTT 값 추출
    try {
      const str = JSON.stringify(d)
      const m = str.match(/"AI_CNTT"\s*:\s*"([^"]*)"/)
      if (m && m[1]) return m[1]
    } catch (e) {
      // ignore
    }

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

    // 사용자 제스처에서 빈 창을 먼저 연다 — 대부분의 팝업 차단기를 우회
    try {
      const doc = `<!doctype html><html><head><meta charset="utf-8"><title>AI 내용 ${idx + 1}</title></head><body>${safeHtml}</body></html>`

      // 팝업 창으로 열기: 이름과 크기/옵션을 지정하면 새 탭 대신 팝업으로 열릴 가능성이 높아집니다.
      const features = 'width=800,height=600,left=200,top=200,toolbar=no,menubar=no,scrollbars=yes,resizable=yes'
      const win = window.open('', 'aiPopup', features)
      if (!win) {
        window.alert('팝업이 차단되었습니다. 브라우저 설정을 확인하세요.')
        return
      }

      // 보안: opener 제거
      try {
        win.opener = null
      } catch (e) {}

      // 문서 쓰기 시 예외가 발생하면 Blob URL로 폴백
      try {
        win.document.open()
        win.document.write(doc)
        win.document.close()
        try {
          win.focus()
        } catch (e) {}
      } catch (writeErr) {
        console.warn('document.write 실패, Blob URL로 폴백', writeErr)
        try {
          const blob = new Blob([doc], { type: 'text/html' })
          const url = URL.createObjectURL(blob)
          win.location.href = url
          setTimeout(() => URL.revokeObjectURL(url), 2000)
        } catch (blobErr) {
          console.error('블롭 기반 새창 열기 실패', blobErr)
          window.alert('새 창을 열 수 없습니다.')
          try {
            win.close()
          } catch (e) {}
        }
      }
    } catch (e) {
      console.error('팝업 처리 중 오류', e)
      window.alert('새 창을 열 수 없습니다.')
    }
  }

  // 모든 결과 삭제
  const handleClearResults = () => {
    setResults([])
    setError(null)
  }

  // 카테고리별 그룹화
  const groupedConfigs = API_CONFIGS.reduce((acc, config) => {
    if (!acc[config.category]) {
      acc[config.category] = []
    }

    acc[config.category].push(config)

    return acc
  }, {})

  return (
    <Box>
      <Typography variant='h4' sx={{ mb: 2 }}>
        하이마트 외부 API 테스트
      </Typography>
      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        외부 API 주소: http://tess.himart.co.kr:80/aichatapi/
        <br />
        개발 환경: Next.js rewrites로 프록시 | 프로덕션: 직접 호출
      </Typography>

      {/* 에러 표시 */}
      {error && (
        <Alert severity='error' sx={{ mb: 3 }} onClose={() => setError(null)}>
          <strong>{error.apiName} 실패:</strong> {error.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* 왼쪽: API 목록 및 설정 */}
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

                        {/* 파라미터 입력 필드 */}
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

        {/* 오른쪽: 결과 표시 */}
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

                        {/* 파라미터 표시 */}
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

                        {/* 결과 데이터 */}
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

                        {/* 세일즈툴 상품정보 AI 변환 버튼 */}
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

      {/* AI 변환 결과는 새 창으로 표시됩니다. */}
    </Box>
  )
}
