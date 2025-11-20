import { useCallback } from "react"
import { useToast } from "./useToast"

export interface ApiError extends Error {
  status?: number
  code?: string
}

export const useErrorHandler = () => {
  const { showToast } = useToast()

  const handleError = useCallback(
    (error: unknown, context?: string) => {
      console.error(`Error in ${context || "unknown context"}:`, error)

      let message = "发生了未知错误"
      let shouldShowToast = true

      if (error instanceof Error) {
        const apiError = error as ApiError

        // 根据错误类型和状态码提供不同的错误消息
        switch (apiError.status) {
          case 400:
            message = "请求参数错误，请检查输入信息"
            break
          case 401:
            message = "未授权访问，请重新登录"
            break
          case 403:
            message = "没有权限执行此操作"
            break
          case 404:
            message = "请求的资源不存在"
            break
          case 408:
            message = "请求超时，请检查网络连接"
            break
          case 429:
            message = "请求过于频繁，请稍后再试"
            break
          case 500:
            message = "服务器内部错误，请稍后重试"
            break
          case 502:
          case 503:
          case 504:
            message = "服务暂时不可用，请稍后重试"
            break
          default:
            if (apiError.message.includes("fetch")) {
              message = "网络连接失败，请检查网络设置"
            } else if (apiError.message.includes("timeout")) {
              message = "请求超时，请重试"
            } else if (apiError.message) {
              message = apiError.message
            }
        }

        // 特殊错误码处理
        if (apiError.code) {
          switch (apiError.code) {
            case "NETWORK_ERROR":
              message = "网络连接失败，请检查网络设置"
              break
            case "TIMEOUT_ERROR":
              message = "请求超时，请重试"
              break
            case "PARSE_ERROR":
              message = "数据解析失败，请重试"
              break
          }
        }
      }

      if (shouldShowToast) {
        showToast(message, "error")
      }

      return message
    },
    [showToast]
  )

  const handleAsyncError = useCallback(
    async <T>(
      asyncFn: () => Promise<T>,
      context?: string,
      options?: {
        showToast?: boolean
        fallbackValue?: T
        retryCount?: number
        retryDelay?: number
      }
    ): Promise<T | null> => {
      const {
        showToast: shouldShowToast = true,
        fallbackValue = null,
        retryCount = 0,
        retryDelay = 1000,
      } = options || {}

      let lastError: unknown

      for (let attempt = 0; attempt <= retryCount; attempt++) {
        try {
          return await asyncFn()
        } catch (error) {
          lastError = error

          if (attempt < retryCount) {
            // 等待后重试
            await new Promise((resolve) =>
              setTimeout(resolve, retryDelay * (attempt + 1))
            )
            continue
          }
        }
      }

      // 所有重试都失败了
      if (shouldShowToast) {
        handleError(lastError, context)
      }

      return fallbackValue as T
    },
    [handleError]
  )

  const createErrorHandler = useCallback(
    (context: string) => {
      return (error: unknown) => handleError(error, context)
    },
    [handleError]
  )

  return {
    handleError,
    handleAsyncError,
    createErrorHandler,
  }
}
