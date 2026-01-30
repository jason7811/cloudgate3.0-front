'use client'

import { Box, Typography, Chip } from '@mui/material'

import { FileUploadButton, FileUploadChip } from '@/components/inputs/FileUploadWithChip'
import InfoTooltip from '@/components/display/InfoTooltip/InfoTooltip'
import StyledRadioBox from '@/components/forms/RadioBox/styled/styledRadioBox'

const FileUploadInputSection = ({ label, tooltip, file, fileRef, onFileChange, onRemoveFile, disabled, isLinked }) => {
  return (
    <StyledRadioBox>
      <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            flexWrap: 'wrap',
            width: '100%'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant='mini500' color='text.primary'>
              {label}
            </Typography>
            {tooltip && <InfoTooltip content={tooltip} iconSize='16px' />}
          </Box>
          <Box sx={{ ml: 'auto' }}>
            <FileUploadButton
              fileInputRef={fileRef}
              accept='.pdf,.jpg,.jpeg,.png'
              onFileChange={onFileChange}
              disabled={disabled}
            />
          </Box>
        </Box>
        {file && (
          <Box sx={{ mt: 2 }}>
            {isLinked ? (
              <Chip
                label={file.name}
                color='secondary'
                variant='tonal'
                sx={{
                  maxWidth: '100%',
                  '& .MuiChip-label': {
                    typography: 'chip',
                    color: 'text.primary'
                  }
                }}
              />
            ) : (
              <FileUploadChip uploadedFile={file} onDelete={onRemoveFile} />
            )}
          </Box>
        )}
      </Box>
    </StyledRadioBox>
  )
}

export default FileUploadInputSection
