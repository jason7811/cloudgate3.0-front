'use client'

import { useState } from 'react'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { BrandCard, BrandCardContent } from '@brand/components'
import CustomTextField from '@core/components/mui/TextField'
import { Button } from '@mui/material'
import { tableData } from '../lib/mockData'
import { CustomTable } from '@components/CustomTable'

function CounselNotice() {
  // 헤더 정의 (checkbox 제외)
  const headCells = [
    { id: 'category', label: '분류', align: 'center', width: '120px' },
    { id: 'title', label: '제목', align: 'center', cellAlign: 'left' },
    {
      id: 'registeredDate',
      label: '등록일',
      align: 'center',
      width: '180px',
      render: value => {
        if (!value) return value
        const [date, time] = value.split(' ')
        return (
          <Box
            sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '2px' }}
          >
            <Typography variant='body2' color='text.primary'>
              {date}
            </Typography>
            {time && (
              <Typography variant='body2' color='text.secondary'>
                {time}
              </Typography>
            )}
          </Box>
        )
      }
    },
    {
      id: 'isExposed',
      label: '노출여부',
      align: 'center',
      width: '120px',
      render: value => (value ? '노출' : '비노출')
    }
  ]

  // 정렬 가능한 컬럼 (등록일만)
  const sortableColumns = ['registeredDate']

  // 이벤트 콜백
  const handleCallbackEvent = event => {
    if (event.callbackType === 'checkbox') {
      console.log('선택된 항목:', event.data.items)
    } else if (event.callbackType === 'rowClick') {
      console.log('클릭한 행:', event.data)
    } else if (event.callbackType === 'icon') {
      if (event.data === 'delete') {
        console.log('삭제 클릭')
      } else if (event.data === 'add') {
        console.log('추가 클릭')
      }
    }
  }

  return (
    <>
      <BrandCard>
        <BrandCardContent>
          <CustomTextField fullWidth multiline placeholder='검색어를 입력하세요.' labelText='검색' />

          <Grid sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button variant='tonal' color='secondary'>
              검색 초기화
            </Button>
            <Button variant='contained' color='primary'>
              검색
            </Button>
          </Grid>
        </BrandCardContent>
      </BrandCard>
      <BrandCard>
        <CustomTable title='공지사항 목록' data={tableData} headCells={headCells} sortableColumns={sortableColumns} />
      </BrandCard>
    </>
  )
}

export default CounselNotice
