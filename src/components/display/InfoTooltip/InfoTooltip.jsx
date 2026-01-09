import Tooltip, { tooltipClasses } from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material'

const NoMaxWidthTooltip = styled(({ className, ...props }) => <Tooltip {...props} classes={{ popper: className }} />)({
  [`& .${tooltipClasses.tooltip}`]: {
    maxWidth: 'none'
  }
})

// ** 툴팁 컴포넌트
const InfoTooltip = ({ content, sx }) => {
  return (
    <>
      <NoMaxWidthTooltip
        arrow
        title={
          <Typography variant='Tooltip' color='text.white' sx={{ whiteSpace: 'pre-line' }}>
            {content}
          </Typography>
        }
        sx={sx}
      >
        <i className='tabler-info-circle text-[20px] text-[var(--mui-palette-text-primary)] cursor-default' />
      </NoMaxWidthTooltip>
    </>
  )
}

export default InfoTooltip
