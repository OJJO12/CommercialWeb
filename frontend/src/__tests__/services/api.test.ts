import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { apiService } from "../../services/api"

// Mock fetch
const mockFetch = vi.fn()
global.fetch = mockFetch

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, "localStorage", {
  value: mockLocalStorage,
})

describe("ApiService", () => {
  beforeEach(() => {
    mockFetch.mockClear()
    mockLocalStorage.getItem.mockClear()
    mockLocalStorage.setItem.mockClear()
    vi.clearAllTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe("getProducts", () => {
    it("should fetch products successfully", async () => {
      const mockProducts = [
        { id: "1", name: "Product 1", price: 100 },
        { id: "2", name: "Product 2", price: 200 },
      ]

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockProducts,
        }),
      })

      const result = await apiService.getProducts()

      expect(result).toEqual(mockProducts)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/api/products",
        {
          signal: expect.any(AbortSignal),
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
    })

    it("should handle HTTP error", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: "Not Found",
        json: async () => ({
          success: false,
          error: "Products not found",
        }),
      })

      await expect(apiService.getProducts()).rejects.toThrow(
        "Products not found"
      )
    })

    it("should handle API error response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: false,
          error: "API Error",
        }),
      })

      await expect(apiService.getProducts()).rejects.toThrow("API Error")
    })

    it("should handle network error", async () => {
      mockFetch.mockRejectedValueOnce(new Error("Failed to fetch"))

      await expect(apiService.getProducts()).rejects.toThrow(
        "Network connection failed"
      )
    })

    it("should handle timeout", async () => {
      vi.useFakeTimers()

      mockFetch.mockImplementationOnce(
        () => new Promise((resolve) => setTimeout(resolve, 15000))
      )

      const promise = apiService.getProducts()

      vi.advanceTimersByTime(10000)

      await expect(promise).rejects.toThrow("Request timeout")
    })
  })

  describe("getProduct", () => {
    it("should fetch single product successfully", async () => {
      const mockProduct = { id: "1", name: "Product 1", price: 100 }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockProduct,
        }),
      })

      const result = await apiService.getProduct("1")

      expect(result).toEqual(mockProduct)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/api/products/1",
        {
          signal: expect.any(AbortSignal),
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
    })
  })

  describe("addToCart", () => {
    beforeEach(() => {
      mockLocalStorage.getItem.mockReturnValue("test-session-id")
    })

    it("should add item to cart successfully", async () => {
      const mockResponse = { message: "Added to cart", cart: [] }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockResponse,
        }),
      })

      const result = await apiService.addToCart("1", 2)

      expect(result).toEqual(mockResponse)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/api/cart/add",
        {
          method: "POST",
          signal: expect.any(AbortSignal),
          headers: {
            "Content-Type": "application/json",
            "X-Session-Id": "test-session-id",
          },
          body: JSON.stringify({ productId: "1", quantity: 2 }),
        }
      )
    })

    it("should generate session ID if not exists", async () => {
      mockLocalStorage.getItem.mockReturnValue(null)
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: {} }),
      })

      await apiService.addToCart("1", 1)

      expect(mockLocalStorage.setItem).toHaveBeenCalledWith(
        "sessionId",
        expect.stringMatching(/^session_[a-z0-9]{9}$/)
      )
    })
  })

  describe("getDashboardData", () => {
    it("should fetch dashboard data with admin token", async () => {
      const mockDashboard = { totalRevenue: 1000, totalOrders: 10 }

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: mockDashboard,
        }),
      })

      const result = await apiService.getDashboardData()

      expect(result).toEqual(mockDashboard)
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/api/admin/dashboard",
        {
          signal: expect.any(AbortSignal),
          headers: {
            "Content-Type": "application/json",
            "X-Admin-Token": "admin-secret-token",
          },
        }
      )
    })
  })

  describe("error handling", () => {
    it("should handle JSON parsing error in error response", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: "Internal Server Error",
        json: async () => {
          throw new Error("Invalid JSON")
        },
      })

      await expect(apiService.getProducts()).rejects.toThrow(
        "HTTP 500: Internal Server Error"
      )
    })

    it("should handle abort signal", async () => {
      const controller = new AbortController()

      mockFetch.mockImplementationOnce((url, options) => {
        if (options?.signal) {
          return Promise.reject(new DOMException("Aborted", "AbortError"))
        }
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: [] }),
        })
      })

      controller.abort()

      await expect(apiService.getProducts()).rejects.toThrow("Request timeout")
    })
  })
})
