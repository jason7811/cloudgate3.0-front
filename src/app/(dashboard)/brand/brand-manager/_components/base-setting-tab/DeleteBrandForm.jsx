'use client'

/* React Imports */
import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

/* MUI Imports */
// import Grid from '@mui/material/Grid2'
// import TextField from '@mui/material/TextField'
import Button from '@mui/material/Button'
import Box from '@mui/material/Box'

/* Custom Components Imports */
import BaseTitleCard from '@/@brand/components/BaseTitleCard'
import AlertTwc from '@/components/dialog/AlertTwc/AlertTwc'
import { useBrandName } from '@components/navigation/TitleHeader/hooks/useBrandName'

/* brand API Imports */
import api from '@/api/brandApi'

const DeleteBrandForm = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const brandName = useBrandName(brandId)
  const router = useRouter()

  // const [enableDeleteBrand, setEnableDeleteBrand] = useState(false)
  const [enableDeleteDialogOpen, setEnableDeleteDialogOpen] = useState(false)
  const [disableDialogOpen, setDisableDialogOpen] = useState(false)

  const [successDialogOpen, setSuccessDialogOpen] = useState(false)
  const [failDialogOpen, setFailDialogOpen] = useState(false)

  const handleDelete = () => {
    // active chatroom 체크
    const Data = {
      sendData: {
        brandId: brandId
      }
    }

    api
      .brandManagement()
      .checkActiveChatRoom(Data)
      .then(res => {
        // console.log('res.data ->', res.data)
        try {
          if (res.data.exists) {
            setDisableDialogOpen(true)
          } else {
            setEnableDeleteDialogOpen(true)
          }
        } catch (e) {
          console.log(e)
        }
      })
      .catch(err => {
        console.log('checkActiveChatRoom: checkActiveChatRoom error ->', err)
      })
  }

  const handleDisableDialogClose = buttonName => {
    // setConfirmDialogOpen(false)
    console.log('삭제불가 handleDisableDialogClose  buttonName ->', buttonName)

    if (buttonName === 'ok') {
      // 실제 삭제 로직 수행
      // 1. 상담중 존재하면 existActiveChatMsg 출력
      // 1-1. 삭제성공하면 삭제성공 메시지 successDialogOpen
      // 1-2. 삭제실패하면 failDeleteBrandMsg

      const Data = {
        brandId: brandId
      }

      api
        .brandManagement()
        .deleteBrand(Data)
        .then(res => {
          console.log('res ->', res)
          setDisableDialogOpen(false)
          try {
            if (res) {
              console.log('지점 삭제:', brandName)
              setSuccessDialogOpen(true)
            } else {
              setFailDialogOpen(true)
            }
          } catch (e) {
            console.log(e)
          }
        })
        .catch(err => {
          console.log('checkActiveChatRoom: checkActiveChatRoom error ->', err)
        })
    }
  }

  const handleEnableialogClose = buttonName => {
    // setConfirmDialogOpen(false)
    console.log('삭제가능 handleEnableialogClose  buttonName ->', buttonName)

    if (buttonName === 'ok') {
      // 실제 삭제 로직 수행
      // 2. 상담중 존재하지 않으면 notExistActiveChatMsg 출력
      // 2-1. 상담방이 없으므로 삭제 성공 메시지 successDialogOpen
      const Data = {
        brandId: brandId
      }

      api
        .brandManagement()
        .deleteBrand(Data)
        .then(res => {
          console.log('res ->', res)
          try {
            setEnableDeleteDialogOpen(false)
            if (res) {
              console.log('지점 삭제:', brandName)
              setSuccessDialogOpen(true)
            } else {
              setFailDialogOpen(true)
            }
          } catch (e) {
            console.log(e)
          }
        })
        .catch(err => {
          console.log('checkActiveChatRoom: checkActiveChatRoom error ->', err)
        })
    }
  }

  const handleFailDialogClose = () => {
    setFailDialogOpen(false)
  }

  const handleSuccessDialogClose = () => {
    setSuccessDialogOpen(false)
    router.replace('/dashboard')
  }

  const existActiveChatMsg = `해당 지점의 아직 진행 중인 상담이 있습니다.\n지점 삭제 시 모든 상담 채널 연동이 해지되며, 상담 중인 상담도 복구가 불가능합니다.\n정말로 삭제하시겠습니까?`
  const notExistActiveChatMsg = `지점 삭제 시 모든 상담 채널 연동이 해지되며,\n복구가 불가능합니다. 삭제하시겠습니까?`
  const failDeleteBrandMsg = `상담방 강제 종료에 실패하였습니다.\n관리자에게 문의해 주세요.`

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

      {/* 상담방 있는경우 삭제 확인 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={existActiveChatMsg}
        isOpen={disableDialogOpen}
        useCancel={true}
        setButton={{ name: '삭제', color: 'primary' }}
        callbackAlertEvent={handleDisableDialogClose}
      />

      {/* 상담방 없는경우 삭제 확인 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={notExistActiveChatMsg}
        isOpen={enableDeleteDialogOpen}
        useCancel={true}
        setButton={{ name: '삭제', color: 'primary' }}
        callbackAlertEvent={handleEnableialogClose}
      />

      {/* 삭제실패 확인 다이얼로그 */}
      <AlertTwc
        title={brandName}
        message={failDeleteBrandMsg}
        isOpen={failDialogOpen}
        useCancel={false}
        setButton={{ name: '확인', color: 'primary' }}
        callbackAlertEvent={handleFailDialogClose}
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
