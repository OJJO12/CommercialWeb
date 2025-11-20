import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import Toast from "../../components/Toast"

describe("Toast", () => {
  const mockOnClose = vi.fn()

  beforeEach(() => {
    vi.useFakeTimers()
    mockOnClose.mockClear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("renders success toast correctly", () => {
    render(<Toast type="success" message="操作成功" onClose={mockOnClose} />)

    expect(screen.getByText("操作成功")).toBeInTheDocument()
    expect(screen.getByRole("button", { name: "关闭" })).toBeInTheDocument()
  })

  it("renders error toast correctly", () => {
    render(<Toast type="error" message="操作失败" onClose={mockOnClose} />)

    expect(screen.getByText("操作失败")).toBeInTheDocument()
  })

  it("renders warning toast correctly", () => {
    render(<Toast type="warning" message="警告信息" onClose={mockOnClose} />)

    expect(screen.getByText("警告信息")).toBeInTheDocument()
  })

  it("calls onClose when close button is clicked", () => {
    render(<Toast type="success" message="测试消息" onClose={mockOnClose} />)

    const closeButton = screen.getByRole("button", { name: "关闭" })
    fireEvent.click(closeButton)

    expect(mockOnClose).toHaveBeenCalledTimes(1)
  })

  it("auto closes after specified duration", async () => {
    render(
      <Toast
        type="success"
        message="测试消息"
        onClose={mockOnClose}
        duration={1000}
      />
    )

    expect(mockOnClose).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1000)

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })
  })

  it("uses default duration when not specified", async () => {
    render(<Toast type="success" message="测试消息" onClose={mockOnClose} />)

    vi.advanceTimersByTime(2999)
    expect(mockOnClose).not.toHaveBeenCalled()

    vi.advanceTimersByTime(1)

    await waitFor(() => {
      expect(mockOnClose).toHaveBeenCalledTimes(1)
    })
  })

  it("applies correct CSS classes for different types", () => {
    const { rerender } = render(
      <Toast type="success" message="测试" onClose={mockOnClose} />
    )
    expect(screen.getByText("测试").closest("div")).toHaveClass(
      "bg-green-50",
      "border-green-200"
    )

    rerender(<Toast type="error" message="测试" onClose={mockOnClose} />)
    expect(screen.getByText("测试").closest("div")).toHaveClass(
      "bg-red-50",
      "border-red-200"
    )

    rerender(<Toast type="warning" message="测试" onClose={mockOnClose} />)
    expect(screen.getByText("测试").closest("div")).toHaveClass(
      "bg-yellow-50",
      "border-yellow-200"
    )
  })
})
