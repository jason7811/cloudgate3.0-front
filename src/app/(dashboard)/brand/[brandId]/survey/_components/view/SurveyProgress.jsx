import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Pagination from '@mui/material/Pagination'
import { SurveyCard } from './progress'
import { NoContentCard } from '@/components/NoContentCard'
import { TabBox } from '@components/TabBox'
import { filterSurveys, SURVEY_MOCK_DATA } from '../lib'
import { CONTENT_WIDTH } from '@/@brand/config/sizeConfig'

const SurveyProgress = () => {
  const params = useParams()
  const brandId = params.brandId
  const [tabBoxValue, setTabBoxValue] = useState('tab1')
  const [page, setPage] = useState(1)
  const itemsPerPage = 4

  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
    setPage(1) // 탭 변경 시 첫 페이지로 리셋
  }

  // 각 탭별 설문조사 개수 계산
  const getSurveyCount = filterType => {
    return filterSurveys(SURVEY_MOCK_DATA, filterType).length
  }

  // TabBox 데이터 (각 탭별 개수 포함)
  const tabBoxData = [
    { value: 'tab1', label: `전체 (${getSurveyCount('tab1')})` },
    { value: 'tab2', label: `진행 (${getSurveyCount('tab2')})` },
    { value: 'tab3', label: `대기 (${getSurveyCount('tab3')})` },
    { value: 'tab4', label: `예정 (${getSurveyCount('tab4')})` },
    { value: 'tab5', label: `완료 (${getSurveyCount('tab5')})` }
  ]

  // 탭별 필터링된 설문조사 목록
  const filteredSurveys = filterSurveys(SURVEY_MOCK_DATA, tabBoxValue)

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
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ flex: 1 }}>
          <TabBox tabList={tabBoxData} callbackEvent={handleTabBoxCallback} activeTab={tabBoxValue} />
        </Box>
        <Box>
          <Typography variant='body2' color='secondary' align='right'>
            ※ 최근 업데이트일 기준으로 정렬됩니다. <br />단 현재 진행중인 설문은 최상위에 정렬됩니다.
          </Typography>
        </Box>
      </Box>
      {filteredSurveys.length === 0 ? (
        <NoContentCard
          message={`등록된 설문조사가 없습니다.
        설문조사 등록에서 설문을 추가해 주세요.`}
        />
      ) : (
        <>
          <Grid container direction='column' sx={{ gap: '8px' }}>
            {paginatedSurveys.map(survey => (
              <SurveyCard key={survey.id} survey={survey} brandId={brandId} />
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
      )}
    </Grid>
  )
}

export default SurveyProgress
