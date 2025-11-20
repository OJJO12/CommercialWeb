import express from "express"
import { loadProducts, findProductById } from "../utils/dataLoader"
import { validateProductId } from "../utils/validation"
import { createError, asyncHandler } from "../middleware/errorHandler"
import { ApiResponse, Product } from "../types"

const router = express.Router()

// GET /api/products - 获取所有产品
router.get(
  "/",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const products = loadProducts()

    const response: ApiResponse<Product[]> = {
      success: true,
      data: products,
    }

    res.json(response)
  })
)

// GET /api/products/:id - 获取单个产品
router.get(
  "/:id",
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const { id } = req.params

    if (!validateProductId(id)) {
      throw createError("Invalid product ID", 400)
    }

    const product = findProductById(id)

    if (!product) {
      throw createError("Product not found", 404)
    }

    const response: ApiResponse<Product> = {
      success: true,
      data: product,
    }

    res.json(response)
  })
)

export default router
