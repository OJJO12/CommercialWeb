import { create } from "zustand"
import { persist } from "zustand/middleware"
import { CartItem, Product } from "../types"
import { apiService } from "../services/api"

interface CartStore {
  items: CartItem[]
  total: number
  isLoading: boolean
  error: string | null
  addItem: (product: Product, quantity?: number) => Promise<void>
  removeItem: (productId: string) => Promise<void>
  updateQuantity: (productId: string, quantity: number) => Promise<void>
  clearCart: () => Promise<void>
  syncWithServer: () => Promise<void>
  getItemCount: () => number
  setError: (error: string | null) => void
  setLoading: (loading: boolean) => void
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      total: 0,
      isLoading: false,
      error: null,

      setError: (error: string | null) => {
        set({ error })
      },

      setLoading: (loading: boolean) => {
        set({ isLoading: loading })
      },

      addItem: async (product: Product, quantity = 1) => {
        try {
          set({ isLoading: true, error: null })

          // 调用后端API
          await apiService.addToCart(product.id, quantity)

          // 更新本地状态
          set((state) => {
            const existingItem = state.items.find(
              (item) => item.productId === product.id
            )

            let newItems: CartItem[]

            if (existingItem) {
              // 更新现有商品数量
              newItems = state.items.map((item) =>
                item.productId === product.id
                  ? {
                      ...item,
                      quantity: item.quantity + quantity,
                      subtotal: (item.quantity + quantity) * product.price,
                    }
                  : item
              )
            } else {
              // 添加新商品
              const newItem: CartItem = {
                productId: product.id,
                product,
                quantity,
                subtotal: product.price * quantity,
              }
              newItems = [...state.items, newItem]
            }

            const newTotal = newItems.reduce(
              (sum, item) => sum + item.subtotal,
              0
            )

            return {
              items: newItems,
              total: newTotal,
              isLoading: false,
            }
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "添加到购物车失败"
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      removeItem: async (productId: string) => {
        try {
          set({ isLoading: true, error: null })

          // 调用后端API
          await apiService.removeFromCart(productId)

          // 更新本地状态
          set((state) => {
            const newItems = state.items.filter(
              (item) => item.productId !== productId
            )
            const newTotal = newItems.reduce(
              (sum, item) => sum + item.subtotal,
              0
            )

            return {
              items: newItems,
              total: newTotal,
              isLoading: false,
            }
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "移除商品失败"
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      updateQuantity: async (productId: string, quantity: number) => {
        if (quantity <= 0) {
          await get().removeItem(productId)
          return
        }

        try {
          set({ isLoading: true, error: null })

          // 调用后端API
          await apiService.updateCartItem(productId, quantity)

          // 更新本地状态
          set((state) => {
            const newItems = state.items.map((item) =>
              item.productId === productId
                ? {
                    ...item,
                    quantity,
                    subtotal: quantity * item.product.price,
                  }
                : item
            )

            const newTotal = newItems.reduce(
              (sum, item) => sum + item.subtotal,
              0
            )

            return {
              items: newItems,
              total: newTotal,
              isLoading: false,
            }
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "更新数量失败"
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      clearCart: async () => {
        try {
          set({ isLoading: true, error: null })

          // 调用后端API清空购物车
          const response = await fetch("http://localhost:3001/api/cart/clear", {
            method: "DELETE",
            headers: {
              "X-Session-Id": localStorage.getItem("sessionId") || "default",
            },
          })

          if (!response.ok) {
            throw new Error("清空购物车失败")
          }

          set({ items: [], total: 0, isLoading: false })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "清空购物车失败"
          set({ error: errorMessage, isLoading: false })
          throw error
        }
      },

      syncWithServer: async () => {
        try {
          set({ isLoading: true, error: null })

          // 从服务器获取购物车数据
          const cartData = await apiService.getCart()

          set({
            items: cartData.items,
            total: cartData.total,
            isLoading: false,
          })
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "同步购物车失败"
          set({ error: errorMessage, isLoading: false })
        }
      },

      getItemCount: () => {
        return get().items.reduce((sum, item) => sum + item.quantity, 0)
      },
    }),
    {
      name: "cart-storage",
    }
  )
)
