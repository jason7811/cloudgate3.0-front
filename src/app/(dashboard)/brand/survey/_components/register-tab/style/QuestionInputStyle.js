// 질문 내용 입력 스타일 정의
export const QuestionInputStyle = {
  questionInputBox: {
    width: '100%',
    border: 1,
    borderColor: 'customColors.inputBorder',
    borderRadius: '6px',
    pt: '24px',
    pb: '24px',
    px: 3,
    mt: '16px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  questionTextField: {
    width: '864px',
    '& .MuiInputBase-root': {
      height: '56px'
    }
  },
  divider: {
    width: '864px',
    my: '16px'
  }
}

