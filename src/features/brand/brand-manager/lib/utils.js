export const bytesToMB = ({ bytes, fixed = 2 }) => {
  return (bytes / (1024 * 1024)).toFixed(fixed)
}

// 운영 시간 옵션 생성 (00:00 ~ 23:55, 5분 단위)
export const generateTimeOptions = () => {
  const times = []
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 5) {
      const timeString = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
      times.push({ value: timeString, label: timeString })
    }
  }
  return times
}
