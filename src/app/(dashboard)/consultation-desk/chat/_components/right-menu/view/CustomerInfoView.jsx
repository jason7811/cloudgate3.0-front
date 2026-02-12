import { useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import api from '@/api/deskApi'
import { AlertTwc, useAlert } from '@/components/dialog/AlertTwc'
import { getConsultHistoryForChat, getCustomerInfoForChat } from '../../externalApiEnv'
import { useRightMenuController } from '../../shared'
import CounselDetailDialog from './dialog/CounselDetailDialog'
import { EXTRA_INFO_API_MAP } from './customer-info/constants'
import { NonWebChatSection, WebChatSection } from './customer-info'

const INITIAL_FORM = { customerName: '', customerPhone: '', email: '', customerNote: '' }

export default function CustomerInfoView() {
  const { chatRoomId, roomDetail, customerExtraInfoSelected, setCustomerExtraInfoSelectedForRoom } =
    useRightMenuController()
  const { showAlert, alertOpen, alertMessage, closeAlert } = useAlert()
  const isWebChat = roomDetail?.moduleChannel?.channelName?.code === 'WEB_CHAT'

  const [counselDetailOpen, setCounselDetailOpen] = useState(false)
  const [selectedCallId, setSelectedCallId] = useState(null)
  const [customerInfo, setCustomerInfo] = useState(null)
  const [customerInfoLoading, setCustomerInfoLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [consultationHistory, setConsultationHistory] = useState([])
  const [consultationHistoryLoading, setConsultationHistoryLoading] = useState(false)
  const [ticketList, setTicketList] = useState([])
  const [ticketListLoading, setTicketListLoading] = useState(false)
  const [formData, setFormData] = useState(INITIAL_FORM)
  const [initialFormData, setInitialFormData] = useState(INITIAL_FORM)

  const custId = roomDetail?.customer?.id ?? null

  //* 웹챗: 고객 정보 (하이마트 외부 API)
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

  //* 웹챗: 상담 이력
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
          const timeWithoutSeconds = timePart.length >= 5 ? timePart.slice(0, 5) : timePart
          return {
            id: item.CALL_ID ?? `row-${idx}-${stdDt}`,
            date: datePart,
            time: timeWithoutSeconds,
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

  //* 비웹챗: 고객 정보 (desk API)
  useEffect(() => {
    if (isWebChat || !chatRoomId) return
    setCustomerInfoLoading(true)
    api
      .chatRoomTab()
      .getCustomerInfo({ sendData: { chatRoomId } })
      .then(res => {
        const d = res?.data?.data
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

  //* 비웹챗: 티켓 목록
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
        setTicketList(Array.isArray(raw) ? raw : [])
      })
      .catch(() => setTicketList([]))
      .finally(() => setTicketListLoading(false))
  }, [isWebChat, roomDetail, formData.customerPhone, formData.email])

  const hasFormChanges =
    formData.customerName !== initialFormData.customerName ||
    formData.customerPhone !== initialFormData.customerPhone ||
    formData.email !== initialFormData.email ||
    formData.customerNote !== initialFormData.customerNote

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
        <WebChatSection
          customerInfo={customerInfo}
          customerInfoLoading={customerInfoLoading}
          customerExtraInfoSelected={customerExtraInfoSelected}
          consultationHistoryLoading={consultationHistoryLoading}
          consultationHistory={consultationHistory}
          chatRoomId={chatRoomId}
          onDetailClick={callId => {
            setSelectedCallId(callId)
            setCounselDetailOpen(true)
          }}
        />
      ) : (
        <NonWebChatSection
          formData={formData}
          setFormData={setFormData}
          roomDetail={roomDetail}
          chatRoomId={chatRoomId}
          saveLoading={saveLoading}
          hasFormChanges={hasFormChanges}
          onSave={handleSaveCustomerInfo}
          ticketListLoading={ticketListLoading}
          ticketList={ticketList}
        />
      )}

      <CounselDetailDialog
        open={counselDetailOpen}
        onClose={() => {
          setCounselDetailOpen(false)
          setSelectedCallId(null)
        }}
        roomDetail={roomDetail}
        chatRoomId={chatRoomId}
        callId={selectedCallId}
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
