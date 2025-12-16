'use client'
import { useState, useMemo } from 'react'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Fade from '@mui/material/Fade'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import CustomTextField from '@/@core/components/mui/TextField'
import { CategorySelect } from '../../../ai-service/edit/_components/faq-dialog'
import { useFaqForm, useCategoryManagement } from '@features/brand/ai-service/hooks'
import {
  NEW_CATEGORY_VALUE,
  NEW_SUB_CATEGORY_VALUE,
  NEW_DETAIL_CATEGORY_VALUE
} from '@features/brand/ai-service/lib/constants'

const KakaoCounselDialog = ({ isOpen, onClose, status, isLinked }) => {
  const [kakaoCounselChannelId, setKakaoCounselChannelId] = useState('')
  const [kakaoCounselChannelPhoneNumber, setKakaoCounselChannelPhoneNumber] = useState('')
  const { open, handleClose } = useAlert(null, {
    isOpen,
    callbackEvent: onClose
  })

  // 폼 관리 훅
  const { control, setValue, category, subCategory } = useFaqForm(null, open)

  // 카테고리 관리 훅
  const categoryManagement = useCategoryManagement(category, subCategory, setValue)

  // 신규 추가 옵션을 제외한 카테고리 옵션 데이터
  const filteredCategoryOptionsData = useMemo(() => {
    const filterNewOptions = options =>
      options.filter(opt => {
        const id = typeof opt === 'object' ? opt.id : opt
        return id !== NEW_CATEGORY_VALUE && id !== NEW_SUB_CATEGORY_VALUE && id !== NEW_DETAIL_CATEGORY_VALUE
      })

    return {
      category: filterNewOptions(categoryManagement.categoryOptionsData.category),
      subCategory: filterNewOptions(categoryManagement.categoryOptionsData.subCategory),
      detailCategory: filterNewOptions(categoryManagement.categoryOptionsData.detailCategory)
    }
  }, [categoryManagement.categoryOptionsData])

  // 카테고리 변경 핸들러
  const handleCategoryChange = (type, value, newValue) => {
    categoryManagement.handleCategoryChange(type, value, newValue)
  }

  // 검색용 아이디 변경 핸들러
  const handleKakaoCounselChannelIdChange = event => {
    setKakaoCounselChannelId(event.target.value)
  }

  // 휴대폰 번호 변경 핸들러
  const handleKakaoCounselChannelPhoneNumberChange = event => {
    setKakaoCounselChannelPhoneNumber(event.target.value)
  }

  return (
    <Dialog
      maxWidth={false}
      open={open}
      onClose={handleClose}
      disableEnforceFocus
      TransitionComponent={Fade}
      PaperProps={{
        sx: {
          width: '900px'
        }
      }}
    >
      <CustomDialogTitle
        title='카카오톡 상담톡'
        subtitle='카카오톡 상담톡은 비즈니스 채널 인증이 완료된 카카오톡 채널만 이용 가능합니다.'
      />
      <DialogContent sx={{ px: 11, py: 11 }}>
        <Grid container spacing={4}>
          <CustomTextField
            fullWidth
            required
            labelText='검색용 아이디'
            name='kakaoCounselChannelId'
            placeholder='검색용 아이디(@UUID) 입력'
            value={kakaoCounselChannelId}
            onChange={handleKakaoCounselChannelIdChange}
          />
          <Box sx={{ display: 'flex', gap: 2, width: '100%' }}>
            <CustomTextField
              fullWidth
              required
              labelText='휴대폰 번호'
              name='kakaoCounselChannelPhoneNumber'
              placeholder='발신 프로필로 등록된 번호 입력 (-제외)'
              value={kakaoCounselChannelPhoneNumber}
              onChange={handleKakaoCounselChannelPhoneNumberChange}
            />
            <Button
              variant='outlined'
              color='secondary'
              sx={{ whiteSpace: 'nowrap', height: 'fit-content', alignSelf: 'flex-end' }}
            >
              인증토큰 발송
            </Button>
          </Box>
          {/* 카테고리 */}
          <CategorySelect
            spacing={2}
            selectLabel='카테고리'
            selectLabelMode='kakaoCounsel'
            control={control}
            categoryOptionsData={filteredCategoryOptionsData}
            category={category}
            subCategory={subCategory}
            handleCategoryChange={handleCategoryChange}
            setValue={setValue}
            setCategoryType={categoryManagement.setCategoryType}
          />
          <CustomTextField
            fullWidth
            labelText='발신 프로필 키'
            name='category'
            placeholder='상담톡 연동 시 자동으로 생성됩니다.'
            value={category}
            onChange={handleCategoryChange}
          />
          <CustomTextField
            fullWidth
            labelText='연동 상태'
            name='status'
            placeholder='연동 상태'
            value={status}
            onChange={handleCategoryChange}
          />
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={handleClose}>
          연동
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default KakaoCounselDialog
