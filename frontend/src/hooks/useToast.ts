import { useState, useCallback } from "react"
import { ToastType } from "../components/Toast"

interface ToastState {
  id: string
  type: ToastType
  message: string
}

export const useToast = () => {
  const [toasts, setToasts] = useState<ToastState[]>([])

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id))
  }, [])

  const showToast = useCallback((message: string, type: ToastType) => {
    const id = Math.random().toString(36).substr(2, 9)
    const newToast: ToastState = { id, type, message }

    setToasts((prev) => [...prev, newToast])

    // 自动移除toast
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id))
    }, 3000)
  }, [])

  const success = useCallback(
    (message: string) => {
      showToast(message, "success")
    },
    [showToast]
  )

  const error = useCallback(
    (message: string) => {
      showToast(message, "error")
    },
    [showToast]
  )

  const warning = useCallback(
    (message: string) => {
      showToast(message, "warning")
    },
    [showToast]
  )

  return {
    toasts,
    showToast,
    success,
    error,
    warning,
    removeToast,
  }
}
