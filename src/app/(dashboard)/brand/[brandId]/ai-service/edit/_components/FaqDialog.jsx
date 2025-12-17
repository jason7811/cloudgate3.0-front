'use client'

import { useCallback } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import Grid from '@mui/material/Grid2'
import Button from '@mui/material/Button'
import DialogActions from '@mui/material/DialogActions'
import Fade from '@mui/material/Fade'
import CustomDialogTitle from '@/components/BaseDialog/CustomDialogTitle'
import { useAlert } from '@/components/AlertTwc'
import InfoBox from '@/@brand/components/InfoBox'
import { FAQ_DIALOG_INFO_BOX_CONTENT } from '@features/brand/ai-service/lib/constants'
import { useFaqForm, useCategoryManagement } from '@features/brand/ai-service/hooks'
import { CategorySelect, CategoryAddForm, FaqFormFields } from './faq-dialog'
import CustomTextField from '@/@core/components/mui/TextField'
import { getCategoryNames } from '@features/brand/ai-service/lib/utils'

const FaqDialog = ({ isOpen, callbackClose, faqData = null, onSave, isReadOnly = false }) => {
  const isEdit = !!faqData

  const { open, handleClose: originalHandleClose } = useAlert(null, {
    isOpen,
    callbackEvent: callbackClose
  })

  // 폼 관리 훅
  const { control, handleSubmit, setValue, errors, category, subCategory, detailCategory } = useFaqForm(faqData, open)

  // 카테고리 관리 훅
  const categoryManagement = useCategoryManagement(category, subCategory, setValue)

  // 카테고리 이름 배열 가져오기 (읽기 전용 모드용)
  const [categoryName, subCategoryName, detailCategoryName] = getCategoryNames(category, subCategory, detailCategory)

  // Dialog 닫을 때 폼 초기화
  const handleClose = useCallback(
    (event, reason) => {
      categoryManagement.resetCategoryState()
      originalHandleClose(event, reason)
    },
    [originalHandleClose, categoryManagement]
  )

  // 등록/수정 핸들러
  const onSubmit = useCallback(
    data => {
      console.log('저장', data)
      onSave?.(data)
      handleClose()
    },
    [onSave, handleClose]
  )

  return (
    <Dialog
      maxWidth={false}
      open={open}
      onClose={handleClose}
      disableEnforceFocus
      TransitionComponent={Fade}
      PaperProps={{
        sx: {
          width: '650px',
          maxWidth: '650px'
        }
      }}
    >
      <CustomDialogTitle title={isEdit ? 'FAQ 수정' : 'FAQ 등록'} />
      <DialogContent sx={{ px: 11, pb: 6, textAlign: 'left' }}>
        <Grid container spacing={4} sx={{ display: 'flex', flexDirection: 'column' }}>
          {!isReadOnly && (
            <InfoBox
              width='full'
              title='FAQ 등록 안내'
              icon='tabler-info-circle'
              content={FAQ_DIALOG_INFO_BOX_CONTENT}
            />
          )}

          {!isReadOnly ? (
            <CategorySelect
              control={control}
              categoryOptionsData={categoryManagement.categoryOptionsData}
              category={category}
              subCategory={subCategory}
              handleCategoryChange={categoryManagement.handleCategoryChange}
              setValue={setValue}
              setCategoryType={categoryManagement.setCategoryType}
            />
          ) : (
            <Grid
              size={12}
              container
              spacing={2}
              sx={{ display: 'flex', flexDirection: 'row', alignItems: 'flex-end' }}
            >
              <Grid size={4}>
                <CustomTextField required value={categoryName} labelText='대분류' inputProps={{ readOnly: true }} />
              </Grid>
              <Grid size={4}>
                <CustomTextField required value={subCategoryName} labelText='중분류' inputProps={{ readOnly: true }} />
              </Grid>
              <Grid size={4}>
                <CustomTextField
                  required
                  value={detailCategoryName}
                  labelText='소분류'
                  inputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>
          )}
          {categoryManagement.categoryType && !isReadOnly && (
            <CategoryAddForm
              categoryType={categoryManagement.categoryType}
              newCategoryInput={categoryManagement.newCategoryInput}
              isDuplicateChecked={categoryManagement.isDuplicateChecked}
              isDuplicateCheckRequired={categoryManagement.isDuplicateCheckRequired}
              onInputChange={categoryManagement.handleInputChange}
              onDuplicateCheck={categoryManagement.handleDuplicateCheck}
              onAdd={categoryManagement.handleAddCategory}
            />
          )}

          <FaqFormFields control={control} errors={errors} readOnly={isReadOnly} />
        </Grid>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', px: 11, pb: 6, textAlign: 'center' }}>
        <Button variant='tonal' color='secondary' onClick={handleClose}>
          취소
        </Button>
        <Button variant='contained' color='primary' onClick={isReadOnly ? handleClose : handleSubmit(onSubmit)}>
          {isReadOnly ? '확인' : isEdit ? '수정' : '등록'}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default FaqDialog
