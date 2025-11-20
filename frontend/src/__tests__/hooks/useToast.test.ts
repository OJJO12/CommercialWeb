import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { useToast } from "../../hooks/useToast"

describe("useToast", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("should initialize with empty toasts array", () => {
    const { result } = renderHook(() => useToast())

    expect(result.current.toasts).toEqual([])
  })

  it("should add success toast", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success("成功消息")
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].type).toBe("success")
    expect(result.current.toasts[0].message).toBe("成功消息")
    expect(result.current.toasts[0].id).toBeDefined()
  })

  it("should add error toast", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.error("错误消息")
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].type).toBe("error")
    expect(result.current.toasts[0].message).toBe("错误消息")
  })

  it("should add warning toast", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.warning("警告消息")
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].type).toBe("warning")
    expect(result.current.toasts[0].message).toBe("警告消息")
  })

  it("should add toast using showToast", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.showToast("自定义消息", "success")
    })

    expect(result.current.toasts).toHaveLength(1)
    expect(result.current.toasts[0].type).toBe("success")
    expect(result.current.toasts[0].message).toBe("自定义消息")
  })

  it("should remove toast manually", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success("测试消息")
    })

    const toastId = result.current.toasts[0].id

    act(() => {
      result.current.removeToast(toastId)
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it("should auto-remove toast after 3 seconds", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success("测试消息")
    })

    expect(result.current.toasts).toHaveLength(1)

    act(() => {
      vi.advanceTimersByTime(3000)
    })

    expect(result.current.toasts).toHaveLength(0)
  })

  it("should handle multiple toasts", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success("消息1")
      result.current.error("消息2")
      result.current.warning("消息3")
    })

    expect(result.current.toasts).toHaveLength(3)
    expect(result.current.toasts[0].message).toBe("消息1")
    expect(result.current.toasts[1].message).toBe("消息2")
    expect(result.current.toasts[2].message).toBe("消息3")
  })

  it("should generate unique IDs for toasts", () => {
    const { result } = renderHook(() => useToast())

    act(() => {
      result.current.success("消息1")
      result.current.success("消息2")
    })

    expect(result.current.toasts[0].id).not.toBe(result.current.toasts[1].id)
  })
})
