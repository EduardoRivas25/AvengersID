import { useEffect, useState } from 'react'

// Mensaje breve que se borra solo.
export function useToast() {
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!message) return undefined
    const timer = setTimeout(() => setMessage(''), 3500)
    return () => clearTimeout(timer)
  }, [message])

  return [message, setMessage]
}
