'use client'

/* MUI Imports */
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Pagination from '@mui/material/Pagination'

/* Custom Components Imports */
import { SurveyCard } from '@app/(dashboard)/brand/[brandId]/survey/_components/progress-tab/SurveyCard'
import { NoContentCard } from '@components/cards/NoContentCard'
import { TabBox } from '@components/navigation/TabBox'

/* Hooks Imports */
import { useSurveyProgress } from '@features/brand/survey/hooks'

/* Constants Imports */
import { CONTENT_WIDTH } from '@brand/config/sizeConfig'

const SurveyProgress = () => {
  const {
    tabBoxValue,
    page,
    tabBoxData,
    filteredSurveys,
    paginatedSurveys,
    totalPages,
    handleTabBoxCallback,
    handlePageChange
  } = useSurveyProgress()

  return (
    <Grid container direction='column' sx={{ gap: '20px' }}>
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
      {filteredSurveys.length === 0 ? (
        <NoContentCard
          message={`등록된 설문조사가 없습니다.
        설문조사 등록에서 설문을 추가해 주세요.`}
        />
      ) : (
        <>
          <Grid container direction='column' rowSpacing={4}>
            {paginatedSurveys.map(survey => (
              <SurveyCard key={survey.id} survey={survey} />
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
