import Card from '@mui/material/Card'
import Typography from '@mui/material/Typography'

const ChatInputField = () => {
  return (
    <Card
      sx={{
        width: '100%',
        backgroundColor: 'white',
        paddingTop: '20px',
        paddingBottom: '10px',
        paddingLeft: '20px',
        paddingRight: '10px'
      }}
    >
      <Typography variant='body1Medium' color='text.main'>
        메시지를 입력하세요.
      </Typography>
    </Card>
  )
}

export default ChatInputField
