'use client'

import { useState } from 'react'
import Grid from '@mui/material/Grid2'
import { BrandCard, BrandCardContent } from '@brand/components'
import CustomTextField from '@core/components/mui/TextField'
import { Button } from '@mui/material'
import { tableData } from '../lib/mockData'

function CounselNotice() {
  // 헤더 정의
  const headData = [
    { id: 'checkbox', type: 'checkbox', align: 'center' },
    { id: 'category', label: '분류', align: 'center' },
    { id: 'title', label: '제목', align: 'center' },
    { id: 'registeredDate', label: '등록일', align: 'center' },
    {
      id: 'isExposed',
      label: '노출여부',
      align: 'center',
      render: value => (value ? '노출' : '비노출')
    }
  ]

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
          <Grid container spacing={6} rowSpacing={4}>
            <Grid size={6}>
              <CustomTextField fullWidth multiline placeholder='상담 공지사항을 입력하세요.' labelText='검색 기간' />
            </Grid>
            <Grid size={6}>
              <CustomTextField fullWidth multiline placeholder='검색어를 입력하세요.' labelText='검색' />
            </Grid>
            <Grid size={12} sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Button variant='tonal' color='secondary'>
                검색 초기화
              </Button>
              <Button variant='contained' color='primary'>
                검색
              </Button>
            </Grid>
          </Grid>
        </BrandCardContent>
      </BrandCard>
      <BrandCard>표 넣기</BrandCard>
    </>
  )
}

export default CounselNotice
