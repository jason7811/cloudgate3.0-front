'use client'

import { useEffect } from 'react'

import { useRouter } from 'next/navigation'

import secureLocalStorage from 'react-secure-storage'

export default function RootPage() {
  const router = useRouter()

  useEffect(() => {
    const token = secureLocalStorage.getItem('token')

    if (token) {
      router.push('/dashboard')
    } else {
      router.push('/login')
    }
  }, [router])

  return <div>loading...</div>
}
