import { useEffect, useState } from 'react'
import dayjs from 'dayjs'

export function useNow(intervalMs = 60_000) {
  const [now, setNow] = useState(dayjs())

  useEffect(() => {
    const id = setInterval(() => {
      setNow(dayjs())
    }, intervalMs)

    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
