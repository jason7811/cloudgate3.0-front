'use client'

/* MUI Imports */
import Typography from '@mui/material/Typography'
import Grid from '@mui/material/Grid2'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'

/* Custom Components Imports */
import { BaseCard, BaseCardContent } from '@brand/components'

const BaseTitleCard = ({
  title,
  subtitle,
  onSave,
  children,
  showSaveButton = false,
  direction = 'column',
  disabled = false
}) => {
  return (
    <Grid container direction='column' sx={{ width: '100%', minWidth: 0 }}>
      <BaseCard>
        <BaseCardContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div>
              <Typography variant='h6'>{title}</Typography>
              <Typography variant='body2' sx={{ whiteSpace: 'pre-line' }}>
                {subtitle}
              </Typography>
            </div>
            <Grid container direction={direction} spacing={4} sx={{ mx: 'auto', width: '100%' }}>
              {children}
            </Grid>
          </Box>
          {showSaveButton && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 6 }}>
              <Button variant='contained' color='primary' onClick={onSave} disabled={disabled}>
                저장
              </Button>
            </Box>
          )}
        </BaseCardContent>
      </BaseCard>
    </Grid>
  )
}

export default BaseTitleCard
