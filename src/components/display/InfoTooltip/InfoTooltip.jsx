import Tooltip, { tooltipClasses } from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import { styled } from '@mui/material'

const NoMaxWidthTooltip = styled(({ className, ...props }) => <Tooltip {...props} classes={{ popper: className }} />)({
  [`& .${tooltipClasses.tooltip}`]: {
    maxWidth: 'none'
  }
})

// ** 툴팁 컴포넌트
const InfoTooltip = ({ content, iconSize = '20px', sx }) => {
  const isString = typeof content === 'string'

  return (
    <>
      <NoMaxWidthTooltip
        arrow
        title={
          isString ? (
            <Typography variant='Tooltip' color='text.white' sx={{ whiteSpace: 'pre-line' }}>
              {content}
            </Typography>
          ) : (
            content
          )
        }
        sx={sx}
      >
        <i className={`tabler-info-circle text-[${iconSize}] text-[var(--mui-palette-text-primary)] cursor-default`} />
      </NoMaxWidthTooltip>
    </>
  )
}

export default InfoTooltip
