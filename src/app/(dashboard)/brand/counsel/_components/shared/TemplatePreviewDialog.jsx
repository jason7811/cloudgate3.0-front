import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import CustomDialogTitle from '@/components/dialog/BaseDialog/CustomDialogTitle'

function TemplatePreviewDialog({ open, onClose, templateData }) {
  const { templateName, templateContent, imageFiles, imageTemplate } = templateData || {}

  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <CustomDialogTitle title='톡 상담 템플릿' subtitle={templateName} />
      <DialogContent sx={{ overflow: 'hidden' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, py: 2, px: 5 }}>
          {/* 템플릿 내용 */}
          <Box
            border={1}
            borderColor='customColors.inputBorder'
            borderRadius='6px'
            px={4}
            py={3}
            sx={{ height: '458px', overflowY: 'auto' }}
          >
            {imageTemplate === 'Y' ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {imageFiles && imageFiles.length > 0 ? (
                  imageFiles.map((file, index) => (
                    <Box
                      key={index}
                      sx={{
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center'
                      }}
                    >
                      <img
                        src={file.preview || file.url || URL.createObjectURL(file)}
                        alt={file.name}
                        style={{
                          maxWidth: '100%',
                          height: 'auto',
                          objectFit: 'contain'
                        }}
                      />
                    </Box>
                  ))
                ) : (
                  <Typography variant='body2' color='text.secondary'>
                    업로드된 이미지가 없습니다.
                  </Typography>
                )}
              </Box>
            ) : (
              <Typography variant='body1' sx={{ whiteSpace: 'pre-wrap' }}>
                {templateContent}
              </Typography>
            )}
          </Box>
        </Box>
      </DialogContent>
      <DialogActions sx={{ justifyContent: 'center', pb: '44px' }}>
        <Button onClick={onClose} variant='contained' color='primary'>
          확인
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default TemplatePreviewDialog
