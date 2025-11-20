import express from "express"
import { findProductById } from "../utils/dataLoader"
import { validateProductId, validateQuantity } from "../utils/validation"
import { createError, asyncHandler } from "../middleware/errorHandler"
import { ApiResponse, CartItem } from "../types"

const router = express.Router()

// 模拟购物车存储（实际项目中应使用数据库或会话存储）
const cartStorage = new Map<string, CartItem[]>()

// POST /api/cart/add - 添加商品到购物车
router.post(
  "/add",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const { productId, quantity = 1 } = req.body
    const sessionId = (req.headers["x-session-id"] as string) || "default"

    if (!validateProductId(productId)) {
      throw createError("Invalid product ID", 400)
    }

    if (!validateQuantity(quantity)) {
      throw createError("Invalid quantity", 400)
    }

    const product = findProductById(productId)
    if (!product) {
      throw createError("Product not found", 404)
    }

    if (!product.inStock) {
      throw createError("Product is out of stock", 400)
    }

    // 获取或创建购物车
    let cart = cartStorage.get(sessionId) || []

    // 查找是否已存在该商品
    const existingItemIndex = cart.findIndex(
      (item) => item.productId === productId
    )

    if (existingItemIndex >= 0) {
      // 更新现有商品数量
      cart[existingItemIndex].quantity += quantity
      cart[existingItemIndex].subtotal =
        cart[existingItemIndex].quantity * product.price
    } else {
      // 添加新商品
      const newItem: CartItem = {
        productId,
        product,
        quantity,
        subtotal: product.price * quantity,
      }
      cart.push(newItem)
    }

    cartStorage.set(sessionId, cart)

    const response: ApiResponse<{ message: string; cart: CartItem[] }> = {
      success: true,
      data: {
        message: "Product added to cart successfully",
        cart,
      },
    }

    res.json(response)
  })
)

// GET /api/cart - 获取购物车内容
router.get(
  "/",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const sessionId = (req.headers["x-session-id"] as string) || "default"
    const cart = cartStorage.get(sessionId) || []

    const total = cart.reduce((sum, item) => sum + item.subtotal, 0)

    const response: ApiResponse<{ items: CartItem[]; total: number }> = {
      success: true,
      data: {
        items: cart,
        total,
      },
    }

    res.json(response)
  })
)

// PUT /api/cart/update - 更新购物车商品数量
router.put(
  "/update",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const { productId, quantity } = req.body
    const sessionId = (req.headers["x-session-id"] as string) || "default"

    if (!validateProductId(productId)) {
      throw createError("Invalid product ID", 400)
    }

    if (!validateQuantity(quantity)) {
      throw createError("Invalid quantity", 400)
    }

    let cart = cartStorage.get(sessionId) || []
    const itemIndex = cart.findIndex((item) => item.productId === productId)

    if (itemIndex === -1) {
      throw createError("Item not found in cart", 404)
    }

    // 更新数量和小计
    cart[itemIndex].quantity = quantity
    cart[itemIndex].subtotal = cart[itemIndex].product.price * quantity

    cartStorage.set(sessionId, cart)

    const total = cart.reduce((sum, item) => sum + item.subtotal, 0)

    const response: ApiResponse<{ items: CartItem[]; total: number }> = {
      success: true,
      data: {
        items: cart,
        total,
      },
    }

    res.json(response)
  })
)

// DELETE /api/cart/remove/:productId - 从购物车移除商品
router.delete(
  "/remove/:productId",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const { productId } = req.params
    const sessionId = (req.headers["x-session-id"] as string) || "default"

    if (!validateProductId(productId)) {
      throw createError("Invalid product ID", 400)
    }

    let cart = cartStorage.get(sessionId) || []
    cart = cart.filter((item) => item.productId !== productId)

    cartStorage.set(sessionId, cart)

    const total = cart.reduce((sum, item) => sum + item.subtotal, 0)

    const response: ApiResponse<{ items: CartItem[]; total: number }> = {
      success: true,
      data: {
        items: cart,
        total,
      },
    }

    res.json(response)
  })
)

// DELETE /api/cart/clear - 清空购物车
router.delete(
  "/clear",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const sessionId = (req.headers["x-session-id"] as string) || "default"

    cartStorage.set(sessionId, [])

    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: {
        message: "Cart cleared successfully",
      },
    }

    res.json(response)
  })
)

export default router
