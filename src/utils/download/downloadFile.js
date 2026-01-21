/**
 * 엑셀 파일 다운로드 URL 생성
 * @param {Object} response - 다운로드할 엑셀파일 객체
 */
export const makeExcelFileUrl = response => {
  let link = document.createElement('a')
  if (response.data) {
    link.href = response.data
    link.target = '_self'
    link.click()
  } else {
    this.$toasted.error(`엑셀 내보내기 에러`)
  }
}
