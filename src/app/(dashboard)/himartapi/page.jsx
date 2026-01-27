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
    params: [{ key: 'CUST_ID', label: 'CUST_ID', defaultValue: '110047167', placeholder: '예: 110047167' }],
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
    params: [{ key: 'PRD_ID', label: 'PRD_ID', defaultValue: '0000138610', placeholder: '예: 0000138610' }],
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
