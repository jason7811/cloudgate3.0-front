// 날짜 포맷팅 (yyyy.mm.dd)
export const formatDate = dateString => {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}.${month}.${day}`
}

// 이미지 경로 변환 (Next.js public 폴더 경로 처리)
export const getImageSrc = imagePath => {
  if (!imagePath) return null

  // /public으로 시작하는 경로는 /로 변환
  if (imagePath.startsWith('/public/')) {
    return imagePath.replace('/public', '')
  }

  return imagePath
}
