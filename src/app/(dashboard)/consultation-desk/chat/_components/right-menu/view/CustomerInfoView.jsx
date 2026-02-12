import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Grid from '@mui/material/Grid2'
import Table from '@mui/material/Table'
import TableBody from '@mui/material/TableBody'
import TableCell from '@mui/material/TableCell'
import TableContainer from '@mui/material/TableContainer'
import TableHead from '@mui/material/TableHead'
import TableRow from '@mui/material/TableRow'
import Typography from '@mui/material/Typography'
import CustomTextField from '@core/components/mui/TextField'
import api from '@/api/deskApi'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { getConsultHistoryForChat, getCustomerInfoForChat } from '../../externalApiEnv'
import { useRightMenuController } from '../../shared'
import CounselDetailDialog from './dialog/CounselDetailDialog'
import BaseInfoItem from '../ui/BaseInfoItem'

/** API 부가정보 필드 → EXTRA_INFO_CHIPS key 매핑 (Y이면 해당 칩 selected) */
const EXTRA_INFO_API_MAP = [
  { apiKey: 'MKTG_AGRMT_YN', chipKey: 'MARKETING_AGREE' },
  { apiKey: 'SMS_AGRMT_YN', chipKey: 'SMS' },
  { apiKey: 'APP_AGRMT_YN', chipKey: 'MARKETING_APP_AGREE' },
  { apiKey: 'ON_MEMB_YN', chipKey: 'ONLINE_STAFF' },
  { apiKey: 'HUSR_YN', chipKey: 'EMPLOYEE' }
]

const EXTRA_INFO_CHIPS = [
  { key: 'MARKETING_AGREE', label: '마케팅 동의' },
  { key: 'SMS', label: 'SMS' },
  { key: 'MARKETING_APP_AGREE', label: '마케팅(APP) 동의' },
  { key: 'ONLINE_STAFF', label: '온라인 직원' },
  { key: 'EMPLOYEE', label: '임직원' }
]

/** 상담 내역 테이블 컬럼 (label, minWidth px, ratio 가중치 - 가로 늘어나면 이 비율로 분배) */
const CONSULTATION_HISTORY_COLUMNS = [
  { label: '날짜', minWidth: 84, ratio: 84 },
  { label: '상담지점', minWidth: 62, ratio: 62 },
  { label: '상담사', minWidth: 62, ratio: 62 },
  { label: '상담 내용', minWidth: 0, ratio: 110 },
  { label: '채널', minWidth: 52, ratio: 52 },
  { label: '상세', minWidth: 56, ratio: 56 }
]

const TICKET_HISTORY_COLUMNS = [
  { label: 'ID', minWidth: 62, ratio: 62 },
  { label: '제목', minWidth: 0, ratio: 100 },
  { label: '상태', minWidth: 56, ratio: 56 },
  { label: '채널', minWidth: 56, ratio: 56 },
  { label: '날짜', minWidth: 88, ratio: 88 },
  { label: '담당자', minWidth: 70, ratio: 70 }
]

const CONSULTATION_RATIO_SUM = CONSULTATION_HISTORY_COLUMNS.reduce((acc, col) => acc + col.ratio, 0)
const TICKET_RATIO_SUM = TICKET_HISTORY_COLUMNS.reduce((acc, col) => acc + col.ratio, 0)
/** 상담 내역 목데이터 */
const MOCK_CONSULTATION_HISTORY = [
  {
    id: 1,
    date: '2026-01-02',
    time: '16:05',
    store: '메가스토어메가스토어메가스토어',
    agent: '상담사 이름',
    title: '상담내역 제목이 들어갑니다. 상담내역 제목이 들어갑니다.',
    channel: '콜'
  },
  {
    id: 2,
    date: '2023-12-11',
    time: '16:05',
    store: '상봉점',
    agent: '홍길동',
    title: '상담내역 제목',
    channel: '챗봇'
  },
  {
    id: 3,
    date: '2023-12-11',
    time: '16:05',
    store: '상봉점',
    agent: '홍길동',
    title: '상담내역 제목',
    channel: '챗봇'
  },
  {
    id: 4,
    date: '2023-12-12',
    time: '16:15',
    store: '강남점',
    agent: '김철수',
    title: '상담내역 제목',
    channel: '콜'
  }
]

const MOCK_TICKET_HISTORY = []
const CustomerInfoView = () => {
  const { chatRoomId, roomDetail, customerExtraInfoSelected, setCustomerExtraInfoSelectedForRoom } =
    useRightMenuController()
  const { showAlert, alertOpen, alertMessage, closeAlert } = useAlert()
  const [counselDetailOpen, setCounselDetailOpen] = useState(false)
  const [customerInfo, setCustomerInfo] = useState(null)
  const [customerInfoLoading, setCustomerInfoLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [consultationHistory, setConsultationHistory] = useState([])
  const [consultationHistoryLoading, setConsultationHistoryLoading] = useState(false)
  const [ticketList, setTicketList] = useState([])
  const [ticketListLoading, setTicketListLoading] = useState(false)
  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    email: '',
    customerNote: ''
  })
  const [initialFormData, setInitialFormData] = useState({
    customerName: '',
    customerPhone: '',
    email: '',
    customerNote: ''
  })

  const custId = roomDetail?.customer?.id ?? null
  const isWebChat = roomDetail?.moduleChannel?.channelName?.code === 'WEB_CHAT'

  // * 웹챗: 고객 정보 조회 (하이마트 외부 API)
  useEffect(() => {
    if (!isWebChat || !chatRoomId || !custId || !setCustomerExtraInfoSelectedForRoom) return
    setCustomerInfoLoading(true)
    setCustomerInfo(null)
    getCustomerInfoForChat(String(custId))
      .then(res => {
        const item = res?.data?.[0] ?? null
        setCustomerInfo(item)
        if (item) {
          const selectedKeys = EXTRA_INFO_API_MAP.filter(
            ({ apiKey }) => String(item[apiKey] ?? '').toUpperCase() === 'Y'
          ).map(({ chipKey }) => chipKey)
          setCustomerExtraInfoSelectedForRoom(chatRoomId, selectedKeys)
        }
      })
      .catch(() => setCustomerInfo(null))
      .finally(() => setCustomerInfoLoading(false))
  }, [isWebChat, chatRoomId, custId, setCustomerExtraInfoSelectedForRoom])

  // * 웹챗: 상담 이력 조회 (coninfoselect) → 상담 내역 테이블
  useEffect(() => {
    if (!isWebChat || !custId) {
      setConsultationHistory([])
      return
    }
    setConsultationHistoryLoading(true)
    setConsultationHistory([])
    getConsultHistoryForChat(String(custId))
      .then(res => {
        const list = res?.data ?? []
        const rows = (Array.isArray(list) ? list : []).map((item, idx) => {
          const stdDt = item.STD_DT ?? ''
          const [datePart = '', timePart = ''] = stdDt.split(' ')
          return {
            id: item.CALL_ID ?? `row-${idx}-${stdDt}`,
            date: datePart,
            time: timePart,
            store: item.CON_ORG_NM ?? '-',
            agent: item.CON_HUSR_NM ?? '-',
            title: item.SUMMARY_SNTC ?? item.DESCRIPTION ?? '-',
            channel: item.INF_CHNL_NM ?? '-'
          }
        })
        setConsultationHistory(rows)
      })
      .catch(() => setConsultationHistory([]))
      .finally(() => setConsultationHistoryLoading(false))
  }, [isWebChat, custId])

  // * 챗룸 아닌 경우: 고객 정보 조회 (customerInfo) → 폼에 반영
  useEffect(() => {
    if (isWebChat || !chatRoomId) return
    setCustomerInfoLoading(true)
    api
      .chatRoomTab()
      .getCustomerInfo({ sendData: { chatRoomId } })
      .then(res => {
        const d = res?.data.data
        if (d) {
          const next = {
            customerName: d.name ?? '',
            customerPhone: d.phoneNumber ?? '',
            email: d.email ?? '',
            customerNote: d.memo ?? ''
          }
          setFormData(prev => ({ ...prev, ...next }))
          setInitialFormData(prev => ({ ...prev, ...next }))
        }
      })
      .catch(() => {})
      .finally(() => setCustomerInfoLoading(false))
  }, [isWebChat, chatRoomId])

  const hasFormChanges =
    formData.customerName !== initialFormData.customerName ||
    formData.customerPhone !== initialFormData.customerPhone ||
    formData.email !== initialFormData.email ||
    formData.customerNote !== initialFormData.customerNote

  // * 이외 채널(웹챗 이외): 고객 정보 수정 (putEditCustomerInfo)
  const handleSaveCustomerInfo = () => {
    if (isWebChat || !chatRoomId) return
    const brandId = roomDetail?.brand?.id
    const userKey = roomDetail?.customer?.userKey ?? ''
    if (brandId == null) return
    setSaveLoading(true)
    api
      .chatRoomTab()
      .putEditCustomerInfo({
        params: { chatRoomId, brandId },
        sendData: {
          brandId,
          channelName: roomDetail?.moduleChannel?.channelName?.code ?? '',
          email: formData.email ?? '',
          memo: formData.customerNote ?? '',
          name: formData.customerName ?? '',
          phoneNumber: formData.customerPhone ?? '',
          remarks: JSON.stringify({ address: {} }),
          userKey
        }
      })
      .then(() => {
        setInitialFormData(prev => ({ ...prev, ...formData }))
        showAlert({ message: '고객 정보가 변경되었습니다.' })
      })
      .catch(() => {})
      .finally(() => setSaveLoading(false))
  }

  // * 챗룸 아닌 경우: 티켓 목록 조회 (customerByTickets) → 티켓 내역 테이블
  useEffect(() => {
    if (isWebChat) {
      setTicketList([])
      return
    }
    const talkBrandId = roomDetail?.brand?.id ?? roomDetail?.brandId ?? roomDetail?.brand?.brandId
    const userKey = roomDetail?.customer?.userKey ?? ''
    if (!talkBrandId || !userKey) {
      setTicketList([])
      return
    }
    setTicketListLoading(true)
    api
      .chatRoomTab()
      .getTicketListByCustomer({
        sendData: {
          talkBrandId,
          channelName: roomDetail?.moduleChannel?.channelName?.code ?? '',
          userKey,
          customerPhoneNumber: formData.customerPhone ?? '',
          customerEmail: formData.customerEmail ?? formData.email ?? '',
          page: 1,
          size: 5
        }
      })
      .then(res => {
        const raw = res?.data?.content ?? res?.data?.data ?? res?.data ?? []
        const list = Array.isArray(raw) ? raw : []
        setTicketList(list)
      })
      .catch(() => setTicketList([]))
      .finally(() => setTicketListLoading(false))
  }, [isWebChat, roomDetail, formData.customerPhone, formData.email])

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0,
        height: '100%',
        overflowY: 'auto',
        overflowX: 'hidden'
      }}
    >
      {isWebChat ? (
        <>
          <Box sx={{ py: '10px', flexShrink: 0 }}>
            <BaseInfoItem
              label='이름'
              value='customerName'
              readOnly
              displayValue={customerInfoLoading ? '...' : customerInfo?.CUST_NM}
            />
            <BaseInfoItem
              label='전화번호'
              value='customerPhone'
              readOnly
              displayValue={customerInfoLoading ? '...' : customerInfo?.MPNO}
            />
            <Box sx={{ py: '10px' }}>
              <BaseInfoItem
                label='부가 정보'
                alignItems='start'
                content={
                  <Grid container spacing={1}>
                    {EXTRA_INFO_CHIPS.map(chip => {
                      const selected = customerExtraInfoSelected.includes(chip.key)
                      return (
                        <Chip
                          key={chip.key}
                          label={chip.label}
                          size='small'
                          sx={{
                            backgroundColor: selected ? 'primary.lightOpacity' : 'action.selected',
                            color: selected ? 'primary.main' : 'text.primary',
                            transition: 'background-color 0.15s ease',
                            boxShadow: 'none'
                          }}
                        />
                      )
                    })}
                  </Grid>
                }
              />
            </Box>
            <BaseInfoItem label='관리 점포' value='manageStore' readOnly displayValue={customerInfo?.MG_ORG_NM} />
            <BaseInfoItem label='전담 직원' value='assignedAgent' readOnly displayValue={customerInfo?.MG_HUSR_NM} />
          </Box>
          <Box sx={{ px: 6, pt: '10px', pb: 5, display: 'flex', flexDirection: 'column', gap: 1, flexShrink: 0 }}>
            <Typography variant='InputLabel' color='text.subtitle'>
              고객 약속 사항
            </Typography>
            <CustomTextField
              fullWidth
              name='customerNote'
              multiline
              rows={4}
              value={customerInfo?.CP_PROC_CNTT ?? ''}
              InputProps={{
                readOnly: true
              }}
            />
          </Box>
        </>
      ) : (
        <>
          <BaseInfoItem
            label='이름'
            readOnly={!chatRoomId}
            value='customerName'
            placeholder='이름 입력'
            displayValue={formData.customerName}
            onChange={e => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
          />
          <BaseInfoItem
            label='전화번호'
            readOnly={!chatRoomId}
            value='customerPhone'
            placeholder='- 없이 번호만 입력하세요.'
            displayValue={formData.customerPhone}
            onChange={e => setFormData(prev => ({ ...prev, customerPhone: e.target.value }))}
          />
          <BaseInfoItem
            label='이메일'
            readOnly={!chatRoomId}
            value='email'
            placeholder='예) example@twc.co.kr'
            displayValue={formData.email}
            onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
          />
          <BaseInfoItem
            label='유저키'
            value='userKey'
            placeholder='자동 생성'
            displayValue={roomDetail?.customer?.userKey ?? ''}
            readOnly={true}
          />
          <Box sx={{ px: 6, pt: '10px', pb: 5, display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
            <div sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant='InputLabel' color='text.subtitle'>
                고객 정보용 내부 메모
              </Typography>
              <CustomTextField
                fullWidth
                name='customerNote'
                multiline
                rows={4}
                value={formData.customerNote}
                onChange={e => setFormData(prev => ({ ...prev, customerNote: e.target.value }))}
                InputProps={{
                  readOnly: !chatRoomId
                }}
              />
            </div>
            <Button
              variant='contained'
              color='primary'
              sx={{ alignSelf: 'flex-end' }}
              disabled={saveLoading || !chatRoomId || !hasFormChanges}
              onClick={handleSaveCustomerInfo}
            >
              저장
            </Button>
          </Box>
        </>
      )}
      {isWebChat ? (
        <>
          <Box
            sx={{
              display: 'flex',
              px: 6,
              flexShrink: 0,
              height: '46px',
              alignItems: 'center',
              borderTop: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='h6'>상담 내역</Typography>
          </Box>
          <TableContainer
            sx={{
              borderTop: '1px solid',
              borderBottom: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              flexShrink: 0
            }}
          >
            <Table size='small' sx={{ width: '100%', tableLayout: 'fixed' }}>
              <colgroup>
                {CONSULTATION_HISTORY_COLUMNS.map(col => (
                  <col
                    key={col.label}
                    style={{
                      minWidth: `${col.minWidth}px`,
                      width: `${(col.ratio / CONSULTATION_RATIO_SUM) * 100}%`
                    }}
                  />
                ))}
              </colgroup>
              <TableHead>
                <TableRow>
                  {CONSULTATION_HISTORY_COLUMNS.map(col => (
                    <TableCell
                      key={col.label}
                      sx={{
                        fontWeight: 700,
                        textAlign: 'center',
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        px: 0,
                        height: '38px',
                        maxHeight: 50
                      }}
                    >
                      {col.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {consultationHistoryLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={CONSULTATION_HISTORY_COLUMNS.length}
                      sx={{
                        height: 308,
                        py: 0,
                        px: 0,
                        borderColor: 'divider',
                        verticalAlign: 'middle'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          color: 'text.secondary'
                        }}
                      >
                        상담 내역 조회 중...
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : consultationHistory.length === 0 || !chatRoomId ? (
                  <TableRow>
                    <TableCell
                      colSpan={CONSULTATION_HISTORY_COLUMNS.length}
                      sx={{
                        height: 308,
                        py: 0,
                        px: 0,
                        borderColor: 'divider',
                        verticalAlign: 'middle'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          gap: '10px'
                        }}
                      >
                        <i className='tabler-mood-empty' style={{ fontSize: 24 }} />
                        <Typography variant='body2' color='text.secondary'>
                          상담 내역이 없습니다.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  consultationHistory.map(row => (
                    <TableRow key={row.id}>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 0
                        }}
                      >
                        <Box
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          <Box component='span' sx={{ display: 'block' }}>
                            {row.date}
                          </Box>
                          <Box component='span' sx={{ display: 'block', color: 'text.secondary' }}>
                            {row.time}
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        <Box
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {row.store}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        <Box
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {row.agent}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        <Box
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {row.title}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        <Box
                          component='span'
                          sx={{
                            display: 'block',
                            minWidth: 0,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {row.channel}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          px: 1,
                          maxHeight: 50,
                          overflow: 'hidden'
                        }}
                      >
                        <Chip
                          size='small'
                          variant='outlined'
                          color='primary'
                          clickable
                          onClick={() => setCounselDetailOpen(true)}
                          sx={{ maxWidth: 44, cursor: 'pointer' }}
                          label='보기'
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      ) : (
        <>
          <Box
            sx={{
              display: 'flex',
              px: 6,
              flexShrink: 0,
              height: '46px',
              alignItems: 'center',
              borderTop: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography variant='h6'>티켓 내역</Typography>
          </Box>
          <TableContainer
            sx={{
              borderTop: '1px solid',
              borderBottom: '1px solid',
              borderColor: 'divider',
              overflow: 'hidden',
              flexShrink: 0
            }}
          >
            <Table size='small' sx={{ width: '100%', tableLayout: 'fixed' }}>
              <colgroup>
                {TICKET_HISTORY_COLUMNS.map(col => (
                  <col
                    key={col.label}
                    style={{
                      minWidth: `${col.minWidth}px`,
                      width: `${(col.ratio / TICKET_RATIO_SUM) * 100}%`
                    }}
                  />
                ))}
              </colgroup>
              <TableHead>
                <TableRow>
                  {TICKET_HISTORY_COLUMNS.map(col => (
                    <TableCell
                      key={col.label}
                      sx={{
                        fontWeight: 700,
                        textAlign: 'center',
                        minWidth: 0,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        px: 0,
                        height: '38px',
                        maxHeight: 50
                      }}
                    >
                      {col.label}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {ticketListLoading ? (
                  <TableRow>
                    <TableCell
                      colSpan={TICKET_HISTORY_COLUMNS.length}
                      sx={{
                        height: 200,
                        py: 0,
                        px: 0,
                        borderColor: 'divider',
                        verticalAlign: 'middle'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          color: 'text.secondary'
                        }}
                      >
                        티켓 내역 조회 중...
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : ticketList.length === 0 || !chatRoomId ? (
                  <TableRow>
                    <TableCell
                      colSpan={TICKET_HISTORY_COLUMNS.length}
                      sx={{
                        height: 308,
                        py: 0,
                        px: 0,
                        borderColor: 'divider',
                        verticalAlign: 'middle'
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '100%',
                          height: '100%',
                          gap: '10px'
                        }}
                      >
                        <i className='tabler-mood-empty' style={{ fontSize: 24 }} />
                        <Typography variant='body2' color='text.secondary'>
                          티켓 내역이 없습니다.
                        </Typography>
                      </Box>
                    </TableCell>
                  </TableRow>
                ) : (
                  ticketList.map(row => (
                    <TableRow key={row.id}>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        {row.dispId ?? '-'}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        <Box
                          sx={{
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }}
                        >
                          {row.subject ?? '-'}
                        </Box>
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        {row.status ?? '-'}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        {row.ticketIncomingChannel ?? '-'}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        {row.createDate ?? '-'}
                      </TableCell>
                      <TableCell
                        sx={{
                          borderColor: 'divider',
                          textAlign: 'center',
                          minWidth: 0,
                          maxHeight: 50,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          px: 1
                        }}
                      >
                        {row.agentName ?? '-'}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </>
      )}
      <CounselDetailDialog
        open={counselDetailOpen}
        onClose={() => setCounselDetailOpen(false)}
        roomDetail={roomDetail}
        chatRoomId={chatRoomId}
      />
      <AlertTwc
        title={alertMessage?.title}
        message={alertMessage?.message}
        isOpen={alertOpen}
        callbackAlertEvent={closeAlert}
      />
    </Box>
  )
}

export default CustomerInfoView
