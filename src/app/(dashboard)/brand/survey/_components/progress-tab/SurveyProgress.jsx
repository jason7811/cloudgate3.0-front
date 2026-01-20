'use client'

import { useState, useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Pagination from '@mui/material/Pagination'
import Button from '@mui/material/Button'

/* Custom Components Imports */
import { SurveyCard } from '@app/(dashboard)/brand/survey/_components/progress-tab/SurveyCard'
import { NoContentCard } from '@components/cards/NoContentCard'
import { TabBox } from '@components/navigation/TabBox'
import { AlertTwc } from '@/components/dialog/AlertTwc'

/* Utils Imports */
import { filterSurveys } from '../shared'

/* Constants Imports */
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'

/* API */
import api from '@/api/brandApi'

const SurveyProgress = () => {
  const searchParams = useSearchParams()
  const brandId = searchParams.get('brandId')
  const [useSurvey, setUseSurvey] = useState(false)
  const router = useRouter()

  useEffect(() => {
    api
      .surveyManageApi()
      .getSurveySettings({
        brandId: brandId
      })
      .then(response => {
        const data = response.data
        const option = data.surveyCustomOption
        setUseSurvey(option.USE_SURVEY)
      })
  }, [])

  const [surveyProgressList, setSurveyProgressList] = useState([])
  const [tabBoxValue, setTabBoxValue] = useState('all')
  const [page, setPage] = useState(1)
  const itemsPerPage = 4

  const [alertOpen, setAlertOpen] = useState(false)
  const [alertMessage, setAlertMessage] = useState({ title: '', message: '', process: '' })

  useEffect(() => {
    api
      .surveyManageApi()
      .getSurveyProgressList({
        sendData: {
          brandId: brandId,
          page: page,
          size: itemsPerPage
        }
      })
      .then(result => {
        if (result.data.code !== 0) throw result.data.message
        setSurveyProgressList(result.data.data)
      })
      .catch(error => {
        setAlertMessage({ title: '', message: error, process: 'error' })
        setAlertOpen(true)
      })
  }, [])

  // 탭 변경 핸들러
  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
    setPage(1) // 탭 변경 시 첫 페이지로 리셋
  }

  // 각 탭별 설문조사 개수 계산
  const getSurveyCount = filterType => {
    return filterSurveys(surveyProgressList, filterType).length
  }

  // TabBox 데이터 (각 탭별 개수 포함)
  const tabBoxData = [
    { value: 'all', label: `전체 (${getSurveyCount('all')})` },
    { value: 'in-progress', label: `진행 (${getSurveyCount('in-progress')})` },
    { value: 'waiting', label: `대기 (${getSurveyCount('waiting')})` },
    { value: 'scheduled', label: `예정 (${getSurveyCount('scheduled')})` },
    { value: 'completed', label: `완료 (${getSurveyCount('completed')})` }
  ]

  // 탭별 필터링된 설문조사 목록
  const filteredSurveys = filterSurveys(surveyProgressList, tabBoxValue)

  // 페이지네이션 계산
  const totalPages = Math.ceil(filteredSurveys.length / itemsPerPage)
  const startIndex = (page - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedSurveys = filteredSurveys.slice(startIndex, endIndex)

  // 페이지 변경 핸들러
  const handlePageChange = (event, value) => {
    setPage(value)
  }

  return (
    <Grid container direction='column' sx={{ gap: '20px' }}>
      <AlertTwc
        title={alertMessage.title}
        message={alertMessage.message}
        isOpen={alertOpen}
        callbackAlertEvent={() => {
          setAlertOpen(false)
        }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: CONTENT_WIDTH }}>
        <Box sx={{ flex: 1 }}>
          <TabBox tabList={tabBoxData} callbackEvent={handleTabBoxCallback} activeTab={tabBoxValue} />
        </Box>
        <Box>
          <Typography variant='body2' color='secondary' align='right'>
            ※ 최근 업데이트일 기준으로 정렬됩니다. <br />단 현재 진행중인 설문은 최상위에 정렬됩니다.
          </Typography>
        </Box>
      </Box>
      {useSurvey ? (
        filteredSurveys.length === 0 ? (
          <NoContentCard
            message={`등록된 설문조사가 없습니다.
        설문조사 등록에서 설문을 추가해 주세요.`}
          />
        ) : (
          <>
            <Grid container direction='column' rowSpacing={4}>
              {paginatedSurveys.map(survey => (
                <SurveyCard key={survey.surveyId} survey={survey} />
              ))}
            </Grid>
            {totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, width: CONTENT_WIDTH }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={handlePageChange}
                  variant='tonal'
                  shape='rounded'
                  size='small'
                  color='primary'
                  showFirstButton
                  showLastButton
                />
              </Box>
            )}
          </>
        )
      ) : (
        <NoContentCard message={'설문조사 사용 설정이 필요합니다.'} icon='tabler-link'>
          <Button
            variant='outlined'
            color='primary'
            size='small'
            onClick={() => {
              router.push(`/brand/survey/?brandId=${brandId}&tab=survey+setting`)
            }}
          >
            설정 페이지로 이동
          </Button>
        </NoContentCard>
      )}
    </Grid>
  )
}

export default SurveyProgress
