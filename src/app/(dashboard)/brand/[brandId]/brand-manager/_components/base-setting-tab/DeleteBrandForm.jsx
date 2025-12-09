'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import BaseSettingTitleCard from '@app/(dashboard)/brand/[brandId]/brand-manager/_components/shared/BaseSettingTitleCard'
import Grid from '@mui/material/Grid2'
import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'
import AlertTwc from '@components/AlertTwc/AlertTwc'
import { useBrandName } from '@components/TitleHeader/hooks/useBrandName'

const DeleteBrandForm = () => {
  const params = useParams()
  const brandId = params?.brandId
  const brandName = useBrandName(brandId)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [successDialogOpen, setSuccessDialogOpen] = useState(false)

  const handleDelete = () => {
    setConfirmDialogOpen(true)
  }

  const handleConfirmDialogClose = buttonName => {
    setConfirmDialogOpen(false)
    if (buttonName === 'ok') {
      // 실제 삭제 로직 수행
      console.log('지점 삭제:', brandName)
      setSuccessDialogOpen(true)
    }
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
  }

  const confirmMessage = `해당 지점의 아직 진행 중인 상담이 있습니다.\n지점 삭제 시 모든 상담 채널 연동이 해지되며, 상담 중인 상담도 복구가 불가능합니다.\n정말로 삭제하시겠습니까`

  return (
    <>
      <BaseSettingTitleCard
        title='지점 삭제'
        subtitle={`지점 삭제 시 해당 지점에게 할당된 상담사의 지점이 할당 해지되며, 모든 상담 채널 연동이 해지되어 복구가 불가능합니다.\n지점을 삭제할 때 해당 지점이 스마트 스토어와 연동되어 있다면, 스마트 스토어 센터에서 지점의 연동을 해지해야 합니다.`}
        onSave={handleDelete}
      >
        <Grid container spacing={2}>
          <Grid size={{ xs: 12 }}>
            <TextField label='브랜드 이름' fullWidth value={brandName || ''} disabled />
          </Grid>
        </Grid>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant='contained' color='primary' onClick={handleDelete}>
            <i className='tabler-trash text-[16px] mr-2' />
            지점 삭제
          </Button>
        </Box>
      </BaseSettingTitleCard>

      {/* 삭제 확인 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={confirmMessage}
        isOpen={confirmDialogOpen}
        useCancel={true}
        setButton={{ name: '삭제', color: 'primary' }}
        callbackAlertEvent={handleConfirmDialogClose}
      />

      {/* 삭제 완료 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message='지점이 삭제되었습니다.'
        isOpen={successDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleSuccessDialogClose}
      />
    </>
  )
}

export default DeleteBrandForm
