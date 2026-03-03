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
import Tabs from '@mui/material/Tabs'
import Tab from '@mui/material/Tab'
import formatAiContent from './utils/formatAiContent'
import DOMPurify from 'dompurify'
import Switch from '@mui/material/Switch'
import FormControlLabel from '@mui/material/FormControlLabel'

import {
  getCustomerInfo,
  getProductInfo,
  getConsultHistory,
  getSalesProductInfo,
  getSttinfoselect,
  getItemLclSelect,
  getItemMclSelect,
  getItemSclSelect,
  getSrchItemListSelect,
  getSrchPrdListSelect,
  getOrderList,
  getProductDetail,
  getChatSummary
} from '@/api/himart'

// 오프라인API 설정 - tess.himart.co.kr/aichatapi
const OFFLINE_API_CONFIGS = [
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
  },
  {
    id: 'srchPrdListSelect',
    name: '모델 검색',
    description: 'POST /srchprdlistselect - 상품 검색 목록을 조회합니다',
    apiFunction: getSrchPrdListSelect,
    params: [
      { key: 'prdSrch', label: 'prdSrch', defaultValue: '1', placeholder: '예: 1' },
      { key: 'minAmount', label: 'minAmount', defaultValue: '1', placeholder: '예: 1' },
      { key: 'maxAmount', label: 'maxAmount', defaultValue: '1000000000', placeholder: '예: 1000000000' },
      { key: 'rePrdName', label: 'rePrdName', defaultValue: 'SR', placeholder: '예: SR' },
      { key: 'cproductyn', label: 'cproductyn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'inventoryYn', label: 'inventoryYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'dctnDt', label: 'dctnDt', defaultValue: '', placeholder: 'YYYYMMDD' },
      { key: 'sorting', label: 'sorting', defaultValue: '1', placeholder: '예: 1' },
      { key: 'subscrtnYn', label: 'subscrtnYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'onlineYn', label: 'onlineYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'hiliYn', label: 'hiliYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'BRCH_ID', label: 'BRCH_ID', defaultValue: 'A6123E', placeholder: '예: A6123E' }
    ],
    category: 'LIST'
  },
  {
    id: 'itemLclSelect',
    name: '품목대분류조회',
    description: 'POST /itemlclselect - 품목 대분류 목록을 조회합니다',
    apiFunction: getItemLclSelect,
    params: [],
    category: 'LIST'
  },
  {
    id: 'itemMclSelect',
    name: '품목중분류조회',
    description: 'POST /itemmclselect - 품목 중분류 목록을 조회합니다',
    apiFunction: getItemMclSelect,
    params: [{ key: 'lclCd', label: 'lclCd', defaultValue: '0001', placeholder: '예: 0001' }],
    category: 'LIST'
  },
  {
    id: 'itemSclSelect',
    name: '품목소분류조회',
    description: 'POST /itemsclselect - 품목 소분류 목록을 조회합니다',
    apiFunction: getItemSclSelect,
    params: [{ key: 'mclCd', label: 'mclCd', defaultValue: '0001', placeholder: '예: 0001' }],
    category: 'LIST'
  },
  {
    id: 'srchItemListSelect',
    name: '품목검색',
    description: 'POST /srchitemlistselect - 품목 검색 목록을 조회합니다',
    apiFunction: getSrchItemListSelect,
    params: [
      { key: 'mclCd', label: 'mclCd', defaultValue: '0001', placeholder: '예: 0001' },
      { key: 'sclCd', label: 'sclCd', defaultValue: '', placeholder: '소분류코드(전체 시 공백)' },
      { key: 'minAmount', label: 'minAmount', defaultValue: '1', placeholder: '예: 1' },
      { key: 'maxAmount', label: 'maxAmount', defaultValue: '1000000', placeholder: '예: 1000000' },
      { key: 'cproductyn', label: 'cproductyn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'inventoryYn', label: 'inventoryYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'dctnDt', label: 'dctnDt', defaultValue: '', placeholder: 'YYYYMMDD' },
      { key: 'sorting', label: 'sorting', defaultValue: '1', placeholder: '예: 1' },
      { key: 'subscrtnYn', label: 'subscrtnYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'onlineYn', label: 'onlineYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'hiliYn', label: 'hiliYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'energyYn', label: 'energyYn', defaultValue: 'N', placeholder: 'Y/N' },
      { key: 'BRCH_ID', label: 'BRCH_ID', defaultValue: 'A6123E', placeholder: '예: A6123E' }
    ],
    category: 'LIST'
  }
]

// 온라인API 설정 - aigateway-dev.e-himart.co.kr
const ONLINE_API_CONFIGS = [
  {
    id: 'orderList',
    name: '구매내역조회',
    description: 'POST /v1/customers/orders/list - 고객 구매내역 조회',
    apiFunction: getOrderList,
    params: [
      { key: 'mbrNo', label: 'mbrNo (EC회원번호)', defaultValue: 'EC0006018100', placeholder: '예: EC0006018100' },
      {
        key: 'hisisCustId',
        label: 'hisisCustId (하이시스고객ID)',
        defaultValue: '117610041',
        placeholder: '예: 117610041'
      },
      { key: 'strtDt', label: 'strtDt (조회시작일자)', defaultValue: '20250901', placeholder: 'YYYYMMDD' },
      { key: 'endDt', label: 'endDt (조회종료일자)', defaultValue: '20250920', placeholder: 'YYYYMMDD' },
      { key: 'cnclPsbOrd', label: 'cnclPsbOrd (주문취소가능주문)', defaultValue: 'Y', placeholder: 'Y/N' },
      { key: 'rtnExchPsbOrd', label: 'rtnExchPsbOrd (교환/환불가능주문)', defaultValue: 'N', placeholder: 'Y/N' },
      {
        key: 'dlvInfoChgPsbOrd',
        label: 'dlvInfoChgPsbOrd (배송정보변경가능주문)',
        defaultValue: 'Y',
        placeholder: 'Y/N'
      },
      { key: 'cnclReqOrd', label: 'cnclReqOrd (취소요청주문)', defaultValue: 'N', placeholder: 'Y/N' },
      {
        key: 'ordClmNo',
        label: 'ordClmNo (온라인주문번호)',
        defaultValue: '202509157321',
        placeholder: '예: 202509157321',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      },
      {
        key: 'ordClmDtlSn',
        label: 'ordClmDtlSn (온라인주문순번)',
        defaultValue: '1',
        placeholder: '예: 1',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      },
      {
        key: 'brchId',
        label: 'brchId (지점코드)',
        defaultValue: 'A6123E',
        placeholder: '예: A6123E',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      },
      {
        key: 'srDt',
        label: 'srDt (판매접수일자)',
        defaultValue: '20250915',
        placeholder: 'YYYYMMDD',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      },
      {
        key: 'srNo',
        label: 'srNo (판매접수번호)',
        defaultValue: '0007',
        placeholder: '예: 0007',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      },
      {
        key: 'srBkdnSeq',
        label: 'srBkdnSeq (판매접수순번)',
        defaultValue: '01',
        placeholder: '예: 01',
        group: 'reqOrdList',
        groupLabel: 'reqOrdList'
      }
    ],
    category: 'LIST'
  },
  {
    id: 'chatSummary',
    name: 'AI 챗봇 지난 대화 요약',
    description: 'GET /ai/abstraction/v1/chat/summary - AI 챗봇 지난 대화 요약',
    apiFunction: getChatSummary,
    params: [
      { key: 'cust_id', label: 'cust_id (고객 ID)', defaultValue: 'Anonymous', placeholder: '예: Anonymous' },
      {
        key: 'thread_id',
        label: 'thread_id (스레드 ID)',
        defaultValue: 'DZdLo8ZHL-wrYF4ib8XFQ0TCgmAxyciF_hVA9gsyGV0',
        placeholder: '예: DZdLo8ZHL-wrYF4ib8XFQ0TCgmAxyciF_hVA9gsyGV0'
      }
    ],
    category: 'LIST'
  },
  {
    id: 'productDetail',
    name: '상품 상세 조회',
    description: 'GET /v1/product/detail - 상품 상세 정보를 조회합니다',
    apiFunction: getProductDetail,
    params: [{ key: 'goodsNo', label: 'goodsNo (상품번호)', defaultValue: '', placeholder: '예: 0000138610' }],
    category: 'LIST'
  }
]

export default function HimartapiPage() {
  const [tabValue, setTabValue] = useState('offline')
  const [apiLoading, setApiLoading] = useState({})
  const [resultsOffline, setResultsOffline] = useState([])
  const [resultsOnline, setResultsOnline] = useState([])
  const [error, setError] = useState(null)
  const [paramValuesOffline, setParamValuesOffline] = useState(() => {
    const initialParams = {}
    OFFLINE_API_CONFIGS.forEach(config => {
      initialParams[config.id] = {}
      config.params.forEach(param => {
        initialParams[config.id][param.key] = param.defaultValue
      })
    })
    return initialParams
  })
  const [paramValuesOnline, setParamValuesOnline] = useState(() => {
    const initialParams = {}
    ONLINE_API_CONFIGS.forEach(config => {
      initialParams[config.id] = {}
      config.params.forEach(param => {
        initialParams[config.id][param.key] = param.defaultValue
      })
    })
    return initialParams
  })

  const [expandedApi, setExpandedApi] = useState(null)
  const [keepHistory, setKeepHistory] = useState(false)

  const isOffline = tabValue === 'offline'
  const apiConfigs = isOffline ? OFFLINE_API_CONFIGS : ONLINE_API_CONFIGS
  const paramValues = isOffline ? paramValuesOffline : paramValuesOnline
  const setParamValues = isOffline ? setParamValuesOffline : setParamValuesOnline
  const results = isOffline ? resultsOffline : resultsOnline
  const setResults = isOffline ? setResultsOffline : setResultsOnline

  // 파라미터 값 변경 핸들러
  const handleParamChange = (team, apiId, paramKey, value) => {
    if (team === 'offline') {
      setParamValuesOffline(prev => ({
        ...prev,
        [apiId]: { ...prev[apiId], [paramKey]: value }
      }))
    } else {
      setParamValuesOnline(prev => ({
        ...prev,
        [apiId]: { ...prev[apiId], [paramKey]: value }
      }))
    }
  }

  // 외부 API 호출 핸들러
  const handleExternalApiCall = async (team, apiConfig) => {
    const { id, name, apiFunction } = apiConfig
    const key = `${team}_${id}`
    const pv = team === 'offline' ? paramValuesOffline : paramValuesOnline
    const setRes = team === 'offline' ? setResultsOffline : setResultsOnline

    setApiLoading(prev => ({ ...prev, [key]: true }))
    setError(null)

    try {
      let params = apiConfig.params.map(param => pv[id][param.key])
      // 구매내역조회: reqOrdList 6개 필드(ordClmNo, ordClmDtlSn, brchId, srDt, srNo, srBkdnSeq)에서 조합
      if (id === 'orderList') {
        const [
          mbrNo,
          hisisCustId,
          strtDt,
          endDt,
          cnclPsbOrd,
          rtnExchPsbOrd,
          dlvInfoChgPsbOrd,
          cnclReqOrd,
          ordClmNo,
          ordClmDtlSn,
          brchId,
          srDt,
          srNo,
          srBkdnSeq
        ] = params
        const reqOrdListJson = JSON.stringify([{ ordClmNo, ordClmDtlSn, brchId, srDt, srNo, srBkdnSeq }])
        params = [
          mbrNo,
          hisisCustId,
          strtDt,
          endDt,
          cnclPsbOrd,
          rtnExchPsbOrd,
          dlvInfoChgPsbOrd,
          cnclReqOrd,
          ordClmNo,
          ordClmDtlSn,
          reqOrdListJson
        ]
      }
      const startTime = Date.now()
      const data = await apiFunction(...params)
      const endTime = Date.now()
      const duration = endTime - startTime

      console.log(`=== ${name} 성공 ===`)
      console.log('응답 데이터:', data)

      const newResult = {
        id: Date.now(),
        apiName: name,
        apiId: id,
        data,
        params: { ...pv[id] },
        timestamp: new Date().toLocaleString('ko-KR'),
        duration,
        success: true
      }

      if (keepHistory) {
        setRes(prev => [newResult, ...prev])
      } else {
        setRes([newResult])
      }
    } catch (err) {
      const userMessage = err?.userMessage || err?.message || '요청 처리 중 오류가 발생했습니다.'
      const debug = err?.__debug ?? null

      console.warn(`=== ${name} 실패 ===`, userMessage, debug ? { __debug: debug } : '')
      setError({ apiName: name, message: userMessage, debug })

      const newError = {
        id: Date.now(),
        apiName: name,
        apiId: id,
        error: userMessage,
        debug,
        params: { ...pv[id] },
        timestamp: new Date().toLocaleString('ko-KR'),
        success: false
      }

      if (keepHistory) {
        setRes(prev => [newError, ...prev])
      } else {
        setRes([newError])
      }
    } finally {
      setApiLoading(prev => ({ ...prev, [key]: false }))
    }
  }

  // 결과 삭제
  const handleDeleteResult = (team, resultId) => {
    if (team === 'offline') {
      setResultsOffline(prev => prev.filter(r => r.id !== resultId))
    } else {
      setResultsOnline(prev => prev.filter(r => r.id !== resultId))
    }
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

  // 현재 탭 결과 삭제
  const handleClearResults = () => {
    if (tabValue === 'offline') {
      setResultsOffline([])
    } else {
      setResultsOnline([])
    }
    setError(null)
  }

  // 카테고리별 그룹화
  const groupedConfigs = apiConfigs.reduce((acc, config) => {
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

      <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 2 }}>
        <Tab value='offline' label='오프라인API 테스트' />
        <Tab value='online' label='온라인API 테스트' />
      </Tabs>

      <Typography variant='body2' color='text.secondary' sx={{ mb: 3 }}>
        {tabValue === 'offline' ? (
          <>
            오프라인API: https://tess.himart.co.kr/aichatapi/
            <br />
            개발 환경: Next.js rewrites로 프록시 | 프로덕션: 직접 호출
          </>
        ) : (
          <>
            온라인API: http://aigateway-dev.e-himart.co.kr/
            <br />
            개발 환경: Next.js rewrites로 프록시 | 프로덕션: 직접 호출
          </>
        )}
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

              {apiConfigs.length === 0 ? (
                <Alert severity='info'>
                  {tabValue === 'online' ? '온라인API가 추가되면 여기에 표시됩니다.' : '오프라인API가 없습니다.'}
                </Alert>
              ) : (
                Object.entries(groupedConfigs).map(([category, configs]) => (
                  <Box key={category} sx={{ mb: 2 }}>
                    <Typography variant='subtitle2' color='primary' sx={{ mb: 1 }}>
                      {category}
                    </Typography>

                    {configs.map(config => {
                      const loadingKey = `${tabValue}_${config.id}`
                      return (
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
                              {apiLoading[loadingKey] && <Chip label='로딩중' size='small' color='primary' />}
                            </Box>
                          </AccordionSummary>
                          <AccordionDetails>
                            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
                              {config.description}
                            </Typography>

                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                              {(() => {
                                const segments = []
                                const params = config.params
                                for (let i = 0; i < params.length; i++) {
                                  const param = params[i]
                                  if (param.group) {
                                    const groupLabel = param.groupLabel ?? param.group
                                    const groupParams = [param]
                                    while (i + 1 < params.length && params[i + 1].group === param.group) {
                                      i += 1
                                      groupParams.push(params[i])
                                    }
                                    segments.push({ type: 'group', label: groupLabel, params: groupParams })
                                  } else {
                                    segments.push({ type: 'single', param })
                                  }
                                }
                                return segments.map((seg, idx) =>
                                  seg.type === 'single' ? (
                                    <TextField
                                      key={seg.param.key}
                                      label={seg.param.label}
                                      size='small'
                                      fullWidth
                                      value={paramValues[config.id]?.[seg.param.key] || ''}
                                      onChange={e =>
                                        handleParamChange(tabValue, config.id, seg.param.key, e.target.value)
                                      }
                                      placeholder={seg.param.placeholder}
                                    />
                                  ) : (
                                    <Box
                                      key={seg.label + idx}
                                      sx={{
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        borderRadius: 1,
                                        p: 2,
                                        bgcolor: 'action.hover'
                                      }}
                                    >
                                      <Typography
                                        variant='caption'
                                        color='text.secondary'
                                        sx={{ display: 'block', mb: 1.5 }}
                                      >
                                        {seg.label}
                                      </Typography>
                                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                        {seg.params.map(p => (
                                          <TextField
                                            key={p.key}
                                            label={p.label}
                                            size='small'
                                            fullWidth
                                            value={paramValues[config.id]?.[p.key] || ''}
                                            onChange={e =>
                                              handleParamChange(tabValue, config.id, p.key, e.target.value)
                                            }
                                            placeholder={p.placeholder}
                                          />
                                        ))}
                                      </Box>
                                    </Box>
                                  )
                                )
                              })()}

                              <Button
                                variant='contained'
                                color='primary'
                                onClick={() => handleExternalApiCall(tabValue, config)}
                                disabled={apiLoading[loadingKey]}
                                fullWidth
                              >
                                {apiLoading[loadingKey] ? '호출 중...' : '호출하기'}
                              </Button>
                            </Box>
                          </AccordionDetails>
                        </Accordion>
                      )
                    })}
                  </Box>
                ))
              )}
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
                          <IconButton size='small' onClick={() => handleDeleteResult(tabValue, result.id)}>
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
