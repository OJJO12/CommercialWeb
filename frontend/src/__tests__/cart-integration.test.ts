import { describe, it, expect, beforeEach, vi } from "vitest"
import { useCartStore } from "../store/cartStore"
import { apiService } from "../services/api"
import { Product } from "../types"

// Mock API service
vi.mock("../services/api", () => ({
  apiService: {
    addToCart: vi.fn(),
    getCart: vi.fn(),
    updateCartItem: vi.fn(),
    removeFromCart: vi.fn(),
  },
}))

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, "localStorage", {
  value: localStorageMock,
})

describe("Cart Integration Tests", () => {
  const mockProduct: Product = {
    id: "1",
    name: "测试产品",
    shortDescription: "测试产品描述",
    description: "完整的测试产品描述",
    price: 99.99,
    imageUrl: "https://picsum.photos/400/300?random=1",
    category: "测试分类",
    inStock: true,
    specifications: {
      brand: "测试品牌",
      model: "TEST-001",
      color: "白色",
    },
  }

  beforeEach(() => {
    // Reset store state
    useCartStore.setState({
      items: [],
      total: 0,
      isLoading: false,
      error: null,
    })

    // Clear all mocks
    vi.clearAllMocks()
  })

  it("should add item to cart and sync with server", async () => {
    const mockApiResponse = {
      message: "Product added to cart successfully",
      cart: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 1,
          subtotal: 99.99,
        },
      ],
    }

    vi.mocked(apiService.addToCart).mockResolvedValue(mockApiResponse)

    const { addItem } = useCartStore.getState()

    await addItem(mockProduct, 1)

    expect(apiService.addToCart).toHaveBeenCalledWith("1", 1)

    const state = useCartStore.getState()
    expect(state.items).toHaveLength(1)
    expect(state.items[0].productId).toBe("1")
    expect(state.items[0].quantity).toBe(1)
    expect(state.total).toBe(99.99)
    expect(state.isLoading).toBe(false)
    expect(state.error).toBe(null)
  })

  it("should handle add to cart API error", async () => {
    const errorMessage = "Network error"
    vi.mocked(apiService.addToCart).mockRejectedValue(new Error(errorMessage))

    const { addItem } = useCartStore.getState()

    await expect(addItem(mockProduct, 1)).rejects.toThrow(errorMessage)

    const state = useCartStore.getState()
    expect(state.items).toHaveLength(0)
    expect(state.error).toBe(errorMessage)
    expect(state.isLoading).toBe(false)
  })

  it("should update item quantity and sync with server", async () => {
    // Setup initial state
    useCartStore.setState({
      items: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 1,
          subtotal: 99.99,
        },
      ],
      total: 99.99,
    })

    const mockApiResponse = {
      items: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 2,
          subtotal: 199.98,
        },
      ],
      total: 199.98,
    }

    vi.mocked(apiService.updateCartItem).mockResolvedValue(mockApiResponse)

    const { updateQuantity } = useCartStore.getState()

    await updateQuantity("1", 2)

    expect(apiService.updateCartItem).toHaveBeenCalledWith("1", 2)

    const state = useCartStore.getState()
    expect(state.items[0].quantity).toBe(2)
    expect(state.items[0].subtotal).toBe(199.98)
    expect(state.total).toBe(199.98)
  })

  it("should remove item from cart and sync with server", async () => {
    // Setup initial state
    useCartStore.setState({
      items: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 1,
          subtotal: 99.99,
        },
      ],
      total: 99.99,
    })

    const mockApiResponse = {
      items: [],
      total: 0,
    }

    vi.mocked(apiService.removeFromCart).mockResolvedValue(mockApiResponse)

    const { removeItem } = useCartStore.getState()

    await removeItem("1")

    expect(apiService.removeFromCart).toHaveBeenCalledWith("1")

    const state = useCartStore.getState()
    expect(state.items).toHaveLength(0)
    expect(state.total).toBe(0)
  })

  it("should sync cart with server", async () => {
    const mockServerCart = {
      items: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 2,
          subtotal: 199.98,
        },
      ],
      total: 199.98,
    }

    vi.mocked(apiService.getCart).mockResolvedValue(mockServerCart)

    const { syncWithServer } = useCartStore.getState()

    await syncWithServer()

    expect(apiService.getCart).toHaveBeenCalled()

    const state = useCartStore.getState()
    expect(state.items).toEqual(mockServerCart.items)
    expect(state.total).toBe(mockServerCart.total)
    expect(state.isLoading).toBe(false)
    expect(state.error).toBe(null)
  })

  it("should handle sync error gracefully", async () => {
    const errorMessage = "Sync failed"
    vi.mocked(apiService.getCart).mockRejectedValue(new Error(errorMessage))

    const { syncWithServer } = useCartStore.getState()

    await syncWithServer()

    const state = useCartStore.getState()
    expect(state.error).toBe(errorMessage)
    expect(state.isLoading).toBe(false)
  })

  it("should calculate total correctly when adding multiple items", async () => {
    const mockProduct2: Product = {
      ...mockProduct,
      id: "2",
      name: "测试产品2",
      price: 149.99,
    }

    // Mock API responses
    vi.mocked(apiService.addToCart)
      .mockResolvedValueOnce({
        message: "Product added to cart successfully",
        cart: [
          {
            productId: "1",
            product: mockProduct,
            quantity: 1,
            subtotal: 99.99,
          },
        ],
      })
      .mockResolvedValueOnce({
        message: "Product added to cart successfully",
        cart: [
          {
            productId: "1",
            product: mockProduct,
            quantity: 1,
            subtotal: 99.99,
          },
          {
            productId: "2",
            product: mockProduct2,
            quantity: 1,
            subtotal: 149.99,
          },
        ],
      })

    const { addItem } = useCartStore.getState()

    await addItem(mockProduct, 1)
    await addItem(mockProduct2, 1)

    const state = useCartStore.getState()
    expect(state.items).toHaveLength(2)
    expect(state.total).toBeCloseTo(249.98, 2)
  })

  it("should get correct item count", () => {
    useCartStore.setState({
      items: [
        {
          productId: "1",
          product: mockProduct,
          quantity: 2,
          subtotal: 199.98,
        },
        {
          productId: "2",
          product: { ...mockProduct, id: "2" },
          quantity: 3,
          subtotal: 299.97,
        },
      ],
      total: 499.95,
    })

    const { getItemCount } = useCartStore.getState()
    expect(getItemCount()).toBe(5) // 2 + 3
  })
})
