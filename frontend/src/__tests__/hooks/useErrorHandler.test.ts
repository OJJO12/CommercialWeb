import { describe, it, expect, vi, beforeEach } from "vitest"
import { renderHook } from "@testing-library/react"
import { useErrorHandler, ApiError } from "../../hooks/useErrorHandler"

// Mock useToast
const mockShowToast = vi.fn()
vi.mock("../../hooks/useToast", () => ({
  useToast: () => ({
    showToast: mockShowToast,
  }),
}))

describe("useErrorHandler", () => {
  beforeEach(() => {
    mockShowToast.mockClear()
    vi.clearAllMocks()
  })

  describe("handleError", () => {
    it("should handle generic Error", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Generic error")

      const message = result.current.handleError(error, "test context")

      expect(message).toBe("Generic error")
      expect(mockShowToast).toHaveBeenCalledWith("Generic error", "error")
    })

    it("should handle 400 Bad Request", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Bad request") as ApiError
      error.status = 400

      const message = result.current.handleError(error)

      expect(message).toBe("请求参数错误，请检查输入信息")
      expect(mockShowToast).toHaveBeenCalledWith(
        "请求参数错误，请检查输入信息",
        "error"
      )
    })

    it("should handle 401 Unauthorized", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Unauthorized") as ApiError
      error.status = 401

      const message = result.current.handleError(error)

      expect(message).toBe("未授权访问，请重新登录")
    })

    it("should handle 404 Not Found", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Not found") as ApiError
      error.status = 404

      const message = result.current.handleError(error)

      expect(message).toBe("请求的资源不存在")
    })

    it("should handle 500 Internal Server Error", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Server error") as ApiError
      error.status = 500

      const message = result.current.handleError(error)

      expect(message).toBe("服务器内部错误，请稍后重试")
    })

    it("should handle network errors", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Failed to fetch") as ApiError

      const message = result.current.handleError(error)

      expect(message).toBe("网络连接失败，请检查网络设置")
    })

    it("should handle timeout errors", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Request timeout") as ApiError

      const message = result.current.handleError(error)

      expect(message).toBe("请求超时，请重试")
    })

    it("should handle custom error codes", () => {
      const { result } = renderHook(() => useErrorHandler())
      const error = new Error("Custom error") as ApiError
      error.code = "NETWORK_ERROR"

      const message = result.current.handleError(error)

      expect(message).toBe("网络连接失败，请检查网络设置")
    })

    it("should handle non-Error objects", () => {
      const { result } = renderHook(() => useErrorHandler())

      const message = result.current.handleError("String error")

      expect(message).toBe("发生了未知错误")
    })
  })

  describe("handleAsyncError", () => {
    it("should return result on success", async () => {
      const { result } = renderHook(() => useErrorHandler())
      const successFn = vi.fn().mockResolvedValue("success result")

      const response = await result.current.handleAsyncError(
        successFn,
        "test context"
      )

      expect(response).toBe("success result")
      expect(successFn).toHaveBeenCalledTimes(1)
      expect(mockShowToast).not.toHaveBeenCalled()
    })

    it("should return fallback value on error", async () => {
      const { result } = renderHook(() => useErrorHandler())
      const errorFn = vi.fn().mockRejectedValue(new Error("Test error"))

      const response = await result.current.handleAsyncError(
        errorFn,
        "test context",
        { fallbackValue: "fallback" }
      )

      expect(response).toBe("fallback")
      expect(errorFn).toHaveBeenCalledTimes(1)
      expect(mockShowToast).toHaveBeenCalled()
    })

    it("should retry on failure", async () => {
      const { result } = renderHook(() => useErrorHandler())
      const errorFn = vi.fn().mockRejectedValue(new Error("Test error"))

      await result.current.handleAsyncError(errorFn, "test context", {
        retryCount: 2,
        retryDelay: 100,
      })

      expect(errorFn).toHaveBeenCalledTimes(3) // 1 initial + 2 retries
    })

    it("should not show toast when showToast is false", async () => {
      const { result } = renderHook(() => useErrorHandler())
      const errorFn = vi.fn().mockRejectedValue(new Error("Test error"))

      await result.current.handleAsyncError(errorFn, "test context", {
        showToast: false,
      })

      expect(mockShowToast).not.toHaveBeenCalled()
    })
  })

  describe("createErrorHandler", () => {
    it("should create error handler with context", () => {
      const { result } = renderHook(() => useErrorHandler())
      const errorHandler = result.current.createErrorHandler("test context")
      const error = new Error("Test error")

      errorHandler(error)

      expect(mockShowToast).toHaveBeenCalledWith("Test error", "error")
    })
  })
})
