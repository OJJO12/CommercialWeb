import { Product, ApiResponse } from "../types"
import { ApiError } from "../hooks/useErrorHandler"

const API_BASE_URL = "http://localhost:3001/api"
const REQUEST_TIMEOUT = 10000 // 10秒超时

class ApiService {
  private createTimeoutPromise(timeout: number): Promise<never> {
    return new Promise((_, reject) => {
      setTimeout(() => {
        const error = new Error("Request timeout") as ApiError
        error.code = "TIMEOUT_ERROR"
        reject(error)
      }, timeout)
    })
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {},
    timeout: number = REQUEST_TIMEOUT
  ): Promise<T> {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), timeout)

      const fetchPromise = fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          ...options.headers,
        },
      })

      const response = await Promise.race([
        fetchPromise,
        this.createTimeoutPromise(timeout),
      ])

      clearTimeout(timeoutId)

      if (!response.ok) {
        const error = new Error(
          `HTTP ${response.status}: ${response.statusText}`
        ) as ApiError
        error.status = response.status

        // 尝试解析错误响应
        try {
          const errorData = await response.json()
          if (errorData.error) {
            error.message = errorData.error
          }
        } catch {
          // 忽略JSON解析错误，使用默认错误消息
        }

        throw error
      }

      const data: ApiResponse<T> = await response.json()

      if (!data.success) {
        const error = new Error(data.error || "API request failed") as ApiError
        error.code = "API_ERROR"
        throw error
      }

      return data.data as T
    } catch (error) {
      if (error instanceof Error) {
        const apiError = error as ApiError

        // 处理网络错误
        if (error.name === "AbortError") {
          apiError.code = "TIMEOUT_ERROR"
          apiError.message = "Request timeout"
        } else if (error.message.includes("Failed to fetch")) {
          apiError.code = "NETWORK_ERROR"
          apiError.message = "Network connection failed"
        }

        throw apiError
      }

      throw error
    }
  }

  async getProducts(): Promise<Product[]> {
    return this.request<Product[]>("/products")
  }

  async getProduct(id: string): Promise<Product> {
    return this.request<Product>(`/products/${id}`)
  }

  async addToCart(productId: string, quantity: number = 1): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/cart/add`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Id": this.getSessionId(),
      },
      body: JSON.stringify({ productId, quantity }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to add to cart")
    }

    return data.data
  }

  async getCart(): Promise<{ items: any[]; total: number }> {
    const response = await fetch(`${API_BASE_URL}/cart`, {
      headers: {
        "X-Session-Id": this.getSessionId(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to get cart")
    }

    return data.data
  }

  async updateCartItem(productId: string, quantity: number): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/cart/update`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "X-Session-Id": this.getSessionId(),
      },
      body: JSON.stringify({ productId, quantity }),
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to update cart")
    }

    return data.data
  }

  async removeFromCart(productId: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/cart/remove/${productId}`, {
      method: "DELETE",
      headers: {
        "X-Session-Id": this.getSessionId(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to remove from cart")
    }

    return data.data
  }

  private getSessionId(): string {
    // 简单的会话ID生成，实际项目中应使用更安全的方式
    let sessionId = localStorage.getItem("sessionId")
    if (!sessionId) {
      sessionId = "session_" + Math.random().toString(36).substr(2, 9)
      localStorage.setItem("sessionId", sessionId)
    }
    return sessionId
  }

  private getAdminToken(): string {
    // 简单的管理员token，实际项目中应使用更安全的方式
    return "admin-secret-token"
  }

  // 管理API方法
  async getDashboardData(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/admin/dashboard`, {
      headers: {
        "X-Admin-Token": this.getAdminToken(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to get dashboard data")
    }

    return data.data
  }

  async getAdminOrders(
    page: number = 1,
    limit: number = 10,
    status?: string
  ): Promise<any> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    })

    if (status && status !== "all") {
      params.append("status", status)
    }

    const response = await fetch(`${API_BASE_URL}/admin/orders?${params}`, {
      headers: {
        "X-Admin-Token": this.getAdminToken(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to get orders")
    }

    return data.data
  }

  async getAdminProducts(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/admin/products`, {
      headers: {
        "X-Admin-Token": this.getAdminToken(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to get products")
    }

    return data.data
  }

  async updateProductStock(productId: string, quantity: number): Promise<any> {
    const response = await fetch(
      `${API_BASE_URL}/admin/products/${productId}/stock`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "X-Admin-Token": this.getAdminToken(),
        },
        body: JSON.stringify({ quantity }),
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to update stock")
    }

    return data.data
  }

  async getAnalytics(): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/admin/analytics`, {
      headers: {
        "X-Admin-Token": this.getAdminToken(),
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    if (!data.success) {
      throw new Error(data.error || "Failed to get analytics")
    }

    return data.data
  }
}

export const apiService = new ApiService()
