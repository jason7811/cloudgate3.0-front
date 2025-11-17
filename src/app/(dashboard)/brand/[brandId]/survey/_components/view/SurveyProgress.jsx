import React, { useState } from 'react'
import { useParams } from 'next/navigation'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { NoContentCard, SurveyCard } from './progress'
import { TabBox } from '@components/TabBox'
import { filterSurveys, SURVEY_MOCK_DATA } from '../lib'

const SurveyProgress = () => {
  const params = useParams()
  const brandId = params.brandId
  const [tabBoxValue, setTabBoxValue] = useState('tab1')

  const handleTabBoxCallback = event => {
    setTabBoxValue(event.data)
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
        <NoContentCard />
      ) : (
        <Grid container direction='column' sx={{ gap: '8px' }}>
          {filteredSurveys.map(survey => (
            <SurveyCard key={survey.id} survey={survey} brandId={brandId} />
          ))}
        </Grid>
      )}
    </Grid>
  )
}

export default SurveyProgress
