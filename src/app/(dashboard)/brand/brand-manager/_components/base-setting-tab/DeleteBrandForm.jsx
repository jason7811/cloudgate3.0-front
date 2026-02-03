'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { useBrandName } from '@components/navigation/TitleHeader/hooks/useBrandName'

import api from '@/api/brandApi'

const CONFIRM_TYPE = {
  HAS_ACTIVE_CHAT: 'hasActiveChat',
  NO_ACTIVE_CHAT: 'noActiveChat'
}

const MESSAGES = {
  hasActiveChat: `해당 지점의 아직 진행 중인 상담이 있습니다.\n지점 삭제 시 모든 상담 채널 연동이 해지되며, 상담 중인 상담도 복구가 불가능합니다.\n정말로 삭제하시겠습니까?`,
  noActiveChat: `지점 삭제 시 모든 상담 채널 연동이 해지되며,\n복구가 불가능합니다. 삭제하시겠습니까?`,
  fail: `상담방 강제 종료에 실패하였습니다.\n관리자에게 문의해 주세요.`,
  success: '지점이 삭제되었습니다.'
}

const DeleteBrandForm = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const brandName = useBrandName(brandId)
  const router = useRouter()

  const [confirmDialogType, setConfirmDialogType] = useState(null) // null | 'hasActiveChat' | 'noActiveChat'
  const [successDialogOpen, setSuccessDialogOpen] = useState(false)
  const [failDialogOpen, setFailDialogOpen] = useState(false)

  const handleDelete = () => {
    api
      .brandManagement()
      .checkActiveChatRoom({ sendData: { brandId } })
      .then(res => {
        if (res.data?.exists) {
          setConfirmDialogType(CONFIRM_TYPE.HAS_ACTIVE_CHAT)
        } else {
          setConfirmDialogType(CONFIRM_TYPE.NO_ACTIVE_CHAT)
        }
      })
      .catch(err => {
        console.error('checkActiveChatRoom error ->', err)
      })
  }

  const handleConfirmDialogClose = buttonName => {
    if (buttonName === 'cancel') {
      setConfirmDialogType(null)

      return
    }

    if (buttonName === 'ok') {
      api
        .brandManagement()
        .deleteBrand({ brandId })
        .then(res => {
          setConfirmDialogType(null)
          if (res) {
            setSuccessDialogOpen(true)
          } else {
            setFailDialogOpen(true)
          }
        })
        .catch(err => {
          console.error('deleteBrand error ->', err)
          setConfirmDialogType(null)
          setFailDialogOpen(true)
        })
    }
  }

  const handleFailDialogClose = () => setFailDialogOpen(false)
  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
    router.replace('/dashboard')
  }

  const isConfirmOpen = confirmDialogType !== null
  const confirmMessage = confirmDialogType ? MESSAGES[confirmDialogType] : ''

  return (
    <>
      <BaseTitleCard
        title='지점 삭제'
        subtitle={`지점 삭제 시 해당 지점에게 할당된 상담사의 지점이 할당 해지되며, 모든 상담 채널 연동이 해지되어 복구가 불가능합니다.\n지점을 삭제할 때 해당 지점이 스마트 스토어와 연동되어 있다면, 스마트 스토어 센터에서 지점의 연동을 해지해야 합니다.`}
        onSave={handleDelete}
      >
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant='contained' color='primary' onClick={handleDelete}>
            <i className='tabler-trash text-[16px] mr-2' />
            지점 삭제
          </Button>
        </Box>
      </BaseTitleCard>

      {/* 삭제 확인 다이얼로그 (상담방 유무에 따라 메시지만 변경) */}
      <AlertTwc
        title={brandName}
        message={confirmMessage}
        isOpen={isConfirmOpen}
        useCancel
        setButton={{ name: '삭제', color: 'primary' }}
        callbackAlertEvent={handleConfirmDialogClose}
      />

      {/* 삭제 실패 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={MESSAGES.fail}
        isOpen={failDialogOpen}
        useCancel={false}
        callbackAlertEvent={handleFailDialogClose}
      />

      {/* 삭제 완료 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={MESSAGES.success}
        isOpen={successDialogOpen}
        useCancel={false}
        callbackAlertEvent={handleSuccessDialogClose}
      />
    </>
  )
}

export default DeleteBrandForm
