import express from "express"
import { loadProducts } from "../utils/dataLoader"
import { loadOrders } from "../utils/dataLoader"
import { createError, asyncHandler } from "../middleware/errorHandler"
import { ApiResponse } from "../types"

const router = express.Router()

// 简单的管理员身份验证中间件
const authenticateAdmin = (
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
) => {
  const adminToken = req.headers["x-admin-token"] as string

  // 简单的token验证，实际项目中应使用更安全的方式
  if (!adminToken || adminToken !== "admin-secret-token") {
    return res.status(401).json({
      success: false,
      error: "Unauthorized access",
    })
  }

  next()
}

// GET /api/admin/dashboard - 获取仪表板数据
router.get(
  "/dashboard",
  authenticateAdmin,
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const products = loadProducts()
    const orders = loadOrders()

    // 计算总销售额
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0)

    // 计算订单数量
    const totalOrders = orders.length

    // 计算平均订单价值
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0

    // 计算每个产品的销售统计
    const productStats = products.map((product) => {
      const productOrders = orders.filter((order) =>
        order.items.some((item) => item.productId === product.id)
      )

      const totalQuantitySold = orders.reduce((sum, order) => {
        const orderItem = order.items.find(
          (item) => item.productId === product.id
        )
        return sum + (orderItem ? orderItem.quantity : 0)
      }, 0)

      const totalRevenue = orders.reduce((sum, order) => {
        const orderItem = order.items.find(
          (item) => item.productId === product.id
        )
        return sum + (orderItem ? orderItem.subtotal : 0)
      }, 0)

      return {
        productId: product.id,
        productName: product.name,
        quantitySold: totalQuantitySold,
        revenue: totalRevenue,
        ordersCount: productOrders.length,
      }
    })

    // 找出热销产品（按销售数量排序）
    const topSellingProducts = [...productStats]
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 3)

    // 计算最近7天的销售趋势
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

    const recentOrders = orders.filter(
      (order) => new Date(order.createdAt) >= sevenDaysAgo
    )

    const dailySales = []
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now.getTime() - i * 24 * 60 * 60 * 1000)
      const dateStr = date.toISOString().split("T")[0]

      const dayOrders = recentOrders.filter((order) =>
        order.createdAt.startsWith(dateStr)
      )

      const dayRevenue = dayOrders.reduce((sum, order) => sum + order.total, 0)

      dailySales.push({
        date: dateStr,
        revenue: dayRevenue,
        orders: dayOrders.length,
      })
    }

    const response: ApiResponse<{
      totalRevenue: number
      totalOrders: number
      averageOrderValue: number
      topSellingProducts: typeof topSellingProducts
      productStats: typeof productStats
      dailySales: typeof dailySales
    }> = {
      success: true,
      data: {
        totalRevenue,
        totalOrders,
        averageOrderValue,
        topSellingProducts,
        productStats,
        dailySales,
      },
    }

    res.json(response)
  })
)

// GET /api/admin/orders - 获取订单列表
router.get(
  "/orders",
  authenticateAdmin,
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const page = parseInt(req.query.page as string) || 1
    const limit = parseInt(req.query.limit as string) || 10
    const status = req.query.status as string

    let orders = loadOrders()

    // 按状态筛选
    if (status && status !== "all") {
      orders = orders.filter((order) => order.status === status)
    }

    // 按创建时间倒序排序
    orders.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )

    // 分页
    const startIndex = (page - 1) * limit
    const endIndex = startIndex + limit
    const paginatedOrders = orders.slice(startIndex, endIndex)

    const response: ApiResponse<{
      orders: typeof paginatedOrders
      pagination: {
        currentPage: number
        totalPages: number
        totalOrders: number
        hasNext: boolean
        hasPrev: boolean
      }
    }> = {
      success: true,
      data: {
        orders: paginatedOrders,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(orders.length / limit),
          totalOrders: orders.length,
          hasNext: endIndex < orders.length,
          hasPrev: page > 1,
        },
      },
    }

    res.json(response)
  })
)

// GET /api/admin/products - 获取产品管理数据
router.get(
  "/products",
  authenticateAdmin,
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const products = loadProducts()
    const orders = loadOrders()

    // 为每个产品添加库存和销售统计
    const productsWithStats = products.map((product) => {
      const totalSold = orders.reduce((sum, order) => {
        const orderItem = order.items.find(
          (item) => item.productId === product.id
        )
        return sum + (orderItem ? orderItem.quantity : 0)
      }, 0)

      const totalRevenue = orders.reduce((sum, order) => {
        const orderItem = order.items.find(
          (item) => item.productId === product.id
        )
        return sum + (orderItem ? orderItem.subtotal : 0)
      }, 0)

      // 模拟库存数量（实际项目中应从数据库获取）
      const stockQuantity = Math.floor(Math.random() * 100) + 10

      return {
        ...product,
        stockQuantity,
        totalSold,
        totalRevenue,
        lowStock: stockQuantity < 20,
      }
    })

    const response: ApiResponse<typeof productsWithStats> = {
      success: true,
      data: productsWithStats,
    }

    res.json(response)
  })
)

// PUT /api/admin/products/:id/stock - 更新产品库存
router.put(
  "/products/:id/stock",
  authenticateAdmin,
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const { id } = req.params
    const { quantity } = req.body

    if (typeof quantity !== "number" || quantity < 0) {
      throw createError("Invalid quantity", 400)
    }

    // 在实际项目中，这里应该更新数据库
    // 现在只是模拟响应
    const response: ApiResponse<{
      productId: string
      newStockQuantity: number
      message: string
    }> = {
      success: true,
      data: {
        productId: id,
        newStockQuantity: quantity,
        message: "Stock updated successfully",
      },
    }

    res.json(response)
  })
)

// GET /api/admin/analytics - 获取分析数据
router.get(
  "/analytics",
  authenticateAdmin,
  asyncHandler(async (req: express.Request, res: express.Response) => {
    const orders = loadOrders()
    const products = loadProducts()

    // 计算月度销售趋势
    const monthlySales = new Map<string, { revenue: number; orders: number }>()

    orders.forEach((order) => {
      const month = order.createdAt.substring(0, 7) // YYYY-MM
      const existing = monthlySales.get(month) || { revenue: 0, orders: 0 }
      monthlySales.set(month, {
        revenue: existing.revenue + order.total,
        orders: existing.orders + 1,
      })
    })

    const monthlyData = Array.from(monthlySales.entries())
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => a.month.localeCompare(b.month))

    // 计算产品类别销售分布
    const categoryStats = new Map<
      string,
      { revenue: number; quantity: number }
    >()

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const product = products.find((p) => p.id === item.productId)
        if (product) {
          const category = product.category
          const existing = categoryStats.get(category) || {
            revenue: 0,
            quantity: 0,
          }
          categoryStats.set(category, {
            revenue: existing.revenue + item.subtotal,
            quantity: existing.quantity + item.quantity,
          })
        }
      })
    })

    const categoryData = Array.from(categoryStats.entries()).map(
      ([category, data]) => ({ category, ...data })
    )

    // 计算客户统计
    const customerStats = {
      totalCustomers: new Set(orders.map((order) => order.customerId)).size,
      repeatCustomers: 0,
      averageOrdersPerCustomer: 0,
    }

    const customerOrderCounts = new Map<string, number>()
    orders.forEach((order) => {
      const count = customerOrderCounts.get(order.customerId) || 0
      customerOrderCounts.set(order.customerId, count + 1)
    })

    customerStats.repeatCustomers = Array.from(
      customerOrderCounts.values()
    ).filter((count) => count > 1).length

    customerStats.averageOrdersPerCustomer =
      customerStats.totalCustomers > 0
        ? orders.length / customerStats.totalCustomers
        : 0

    const response: ApiResponse<{
      monthlySales: typeof monthlyData
      categoryStats: typeof categoryData
      customerStats: typeof customerStats
    }> = {
      success: true,
      data: {
        monthlySales: monthlyData,
        categoryStats: categoryData,
        customerStats,
      },
    }

    res.json(response)
  })
)

export default router
