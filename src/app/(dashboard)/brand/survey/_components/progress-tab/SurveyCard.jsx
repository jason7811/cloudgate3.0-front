'use client'

import { useState } from 'react'

import { useSearchParams, useRouter } from 'next/navigation'

/* MUI Imports */
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/* Custom Components Imports */
import { ItemCard } from '@/components/cards/ItemCard'
import { AlertTwc } from '@/components/dialog/AlertTwc'
import { formatDate, getActualSurveyStatus, SURVEY_ACTION_BUTTONS, SURVEY_PROGRESS_STATUS } from '../shared'

import { SurveyProgressChipStyles, SurveyActionButtonStyles } from './ButtonStyle'
import api from '@/api/brandApi'

const handleViewClick = surveyId => {
  window.open(`/survey/preview?surveyId=${surveyId}`, '_blank', 'scrollbars=yes width=800 resizable=yes')
}

/**
 * 공통 액션 버튼 컴포넌트
 */
const ActionButton = ({ buttonType, sx, surveyId, onClick }) => {
  return (
    <Button
      variant='outlined'
      size='small'
      sx={theme => ({
        ...(SurveyActionButtonStyles[buttonType]?.(theme) || SurveyActionButtonStyles.view(theme)),
        ...(typeof sx === 'function' ? sx(theme) : sx)
      })}
      onClick={buttonType === 'view' ? () => handleViewClick(surveyId) : onClick ? onClick : null}
    >
      {SURVEY_ACTION_BUTTONS[buttonType] || SURVEY_ACTION_BUTTONS.view}
    </Button>
  )
}

/**
 * 설문보기 및 상태별 액션 버튼
 */
const SurveyActionButtons = ({ surveyType, surveyId }) => {
  const isScheduled = surveyType === 'scheduled'

  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '', process: '' })

  const clickWaitingButton = () => {
    api
      .surveyManageApi()
      .getSurveyOptionByBrand({
        sendData: {
          type: 'CLOUD_GATE',
          brandId: brandId
        }
      })
      .then(result => {
        const option = JSON.parse(result.data.data.surveyData)

        api
          .surveyManageApi()
          .getCheckReserved({
            sendData: {
              surveyId: surveyId
            }
          })
          .then(result => {
            const data = result.data

            if (data.code !== 0) {
              if (data.code === -16014) {
                if (option.SEND_TIMING !== 'AGENT_END_COUNSELING') {
                  setAlertMessage({
                    title: '',
                    message:
                      '동일한 기간에 진행 중인 설문조사가 있습니다.<br/>설문조사 설정에서 톡 상담 시 자동전송 시점을<br/><strong>"상담사 상담 종료 시"</strong>로 변경하고 다시 시도해주세요.'
                  })
                  setAlertOpen(true)

                  return
                }
              } else {
                throw result.data.message
              }
            }

            setAlertMessage({
              title: '',
              message: '설문조사를 진행하시겠습니까?\n진행 이후 내용 수정은 불가합니다.',
              callback: () => {
                setAlertOpen(false)
                api
                  .surveyManageApi()
                  .postUpdateSurveyState({
                    sendData: {
                      surveyId: surveyId,
                      surveyStatus: 'RESERVED'
                    }
                  })
                  .then(result => {
                    if (result.data.code !== 0) throw result.data.message
                    setAlertMessage({ title: '', message: '설문조사가 진행됩니다.' })
                    setAlertOpen(true)
                  })
                  .catch(error => {
                    setAlertMessage({ title: '', message: error, process: 'error' })
                    setAlertOpen(true)
                  })
              }
            })
            setAlertOpen(true)
          })
      })
  }

  const clickInProgressButton = () => {
    setAlertMessage({
      title: '',
      message: '설문조사를 종료하시겠습니까?',
      callback: () => {
        setAlertOpen(false)
        api
          .surveyManageApi()
          .postUpdateSurveyState({
            sendData: {
              surveyId: surveyId,
              surveyStatus: 'COMPLETED'
            }
          })
          .then(result => {
            if (result.data.code !== 0) throw result.data.message
            setAlertMessage({ title: '', message: '설문조사가 종료되었습니다.' })
            setAlertOpen(true)
          })
          .catch(error => {
            setAlertMessage({ title: '', message: error, process: 'error' })
            setAlertOpen(true)
          })
      }
    })
    setAlertOpen(true)
  }

  return (
    <>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={alertMessage.useCancel !== undefined ? alertMessage.useCancel : true}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
      {/* 설문보기 버튼 (공통) */}
      <ActionButton buttonType='view' sx={{ marginTop: isScheduled ? 0 : '3px' }} surveyId={surveyId} />
      {/* 상태별 액션 버튼 */}
      {surveyType === 'in-progress' && <ActionButton buttonType='in-progress' onClick={clickInProgressButton} />}
      {surveyType === 'waiting' && <ActionButton buttonType='waiting' onClick={clickWaitingButton} />}
      {surveyType === 'completed' && <ActionButton buttonType='completed' />}
    </>
  )
}

// ** 설문조사 카드 메인 컴포넌트
export const SurveyCard = ({ survey }) => {
  // 업데이트일은 임시로 시작일로 설정 (실제 데이터에 맞게 수정 필요) -> 수정일자로 변경
  const updateDate = survey.modifyDate

  const router = useRouter()
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '', process: '' })

  const onEdit = () => {
    router.push(`/brand/survey?brandId=${brandId}&tab=survey+register&surveyId=${survey.surveyId}`)
  }

  const onDelete = () => {
    setAlertMessage({
      title: '',
      message: '작성 중인 설문조사가 삭제됩니다.\n설문조사를 삭제하시겠습니까?',
      callback: () => {
        setAlertOpen(false)
        api
          .surveyManageApi()
          .postUpdateSurveyState({
            sendData: {
              surveyId: survey.surveyId,
              surveyStatus: 'DELETED'
            }
          })
          .then(result => {
            if (result.data.code !== 0) throw result.data.message
            setAlertMessage({ title: '', message: '설문조사가 삭제되었습니다.' })
            setAlertOpen(true)
          })
          .catch(error => {
            setAlertMessage({ title: '', message: error, process: 'error' })
            setAlertOpen(true)
          })
      }
    })
    setAlertOpen(true)
  }

  // 기간에 따라 실제 상태 계산 -> 상태로 리턴 하게 고침
  const actualStatus = getActualSurveyStatus(survey)

  // 상태 배지 설정
  const statusBadge = {
    label: SURVEY_PROGRESS_STATUS[actualStatus] || actualStatus,
    variant: 'survey',
    getStyles: theme => SurveyProgressChipStyles[actualStatus]?.(theme) || SurveyProgressChipStyles.completed(theme)
  }

  // 정보 영역 설정
  const info = {
    title: survey.surveyName,
    metaItems: [
      {
        label: '기간',
        value: `${formatDate(survey.startDate)} ~ ${formatDate(survey.endDate)}`,
        labelColor: 'primary.main',
        valueColor: 'text.secondary'
      },
      {
        label: '업데이트',
        value: formatDate(updateDate),
        labelColor: 'primary.main',
        valueColor: 'secondary'
      }
    ]
  }

  // 수정/삭제 버튼 비활성화 여부
  const isEditDeleteDisabled = actualStatus === 'in-progress' || actualStatus === 'completed'

  // 설문보기/상태별 액션 버튼을 extraContent로 전달
  const isScheduled = actualStatus === 'scheduled'

  const extraContent = (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: isScheduled ? 'center' : 'flex-start',
        alignItems: 'flex-end',
        gap: '7px',
        marginRight: '12px'
      }}
    >
      <SurveyActionButtons surveyType={actualStatus} surveyId={survey.surveyId} />
    </Box>
  )

  return (
    <>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        useCancel={alertMessage.useCancel !== undefined ? alertMessage.useCancel : true}
        callbackAlertEvent={event => {
          if (event !== 'cancel' && alertMessage.callback) {
            alertMessage.callback()
          } else {
            setAlertOpen(false)
          }
        }}
      />
      <ItemCard
        statusBadge={statusBadge}
        info={info}
        extraContent={extraContent}
        actions={{
          showDivider: true,
          hasButtons: {
            disabled: isEditDeleteDisabled,
            onEdit: onEdit || (() => {}),
            onDelete: onDelete || (() => {})
          }
        }}
      />
    </>
  )
}
