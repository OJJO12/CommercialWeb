import request from "supertest"
import express from "express"
import adminRoutes from "../routes/admin"
import { errorHandler } from "../middleware/errorHandler"

const app = express()
app.use(express.json())
app.use("/api/admin", adminRoutes)
app.use(errorHandler)

describe("Admin API Integration Tests", () => {
  const adminToken = "admin-secret-token"
  const invalidToken = "invalid-token"

  describe("Authentication", () => {
    it("should return 401 for missing admin token", async () => {
      const response = await request(app).get("/api/admin/dashboard")

      expect(response.status).toBe(401)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Unauthorized access")
    })

    it("should return 401 for invalid admin token", async () => {
      const response = await request(app)
        .get("/api/admin/dashboard")
        .set("X-Admin-Token", invalidToken)

      expect(response.status).toBe(401)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Unauthorized access")
    })
  })

  describe("GET /api/admin/dashboard", () => {
    it("should return dashboard data with valid token", async () => {
      const response = await request(app)
        .get("/api/admin/dashboard")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty("totalRevenue")
      expect(response.body.data).toHaveProperty("totalOrders")
      expect(response.body.data).toHaveProperty("averageOrderValue")
      expect(response.body.data).toHaveProperty("topSellingProducts")
      expect(response.body.data).toHaveProperty("productStats")
      expect(response.body.data).toHaveProperty("dailySales")

      expect(typeof response.body.data.totalRevenue).toBe("number")
      expect(typeof response.body.data.totalOrders).toBe("number")
      expect(typeof response.body.data.averageOrderValue).toBe("number")
      expect(Array.isArray(response.body.data.topSellingProducts)).toBe(true)
      expect(Array.isArray(response.body.data.productStats)).toBe(true)
      expect(Array.isArray(response.body.data.dailySales)).toBe(true)
    })

    it("should calculate correct statistics", async () => {
      const response = await request(app)
        .get("/api/admin/dashboard")
        .set("X-Admin-Token", adminToken)

      const { data } = response.body

      // Check that revenue is positive
      expect(data.totalRevenue).toBeGreaterThan(0)

      // Check that orders count is positive
      expect(data.totalOrders).toBeGreaterThan(0)

      // Check that average order value is calculated correctly
      if (data.totalOrders > 0) {
        expect(data.averageOrderValue).toBe(
          data.totalRevenue / data.totalOrders
        )
      }

      // Check product stats structure
      data.productStats.forEach((stat: any) => {
        expect(stat).toHaveProperty("productId")
        expect(stat).toHaveProperty("productName")
        expect(stat).toHaveProperty("quantitySold")
        expect(stat).toHaveProperty("revenue")
        expect(stat).toHaveProperty("ordersCount")
        expect(typeof stat.quantitySold).toBe("number")
        expect(typeof stat.revenue).toBe("number")
      })

      // Check daily sales structure
      data.dailySales.forEach((day: any) => {
        expect(day).toHaveProperty("date")
        expect(day).toHaveProperty("revenue")
        expect(day).toHaveProperty("orders")
        expect(typeof day.revenue).toBe("number")
        expect(typeof day.orders).toBe("number")
      })
    })
  })

  describe("GET /api/admin/orders", () => {
    it("should return paginated orders list", async () => {
      const response = await request(app)
        .get("/api/admin/orders")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty("orders")
      expect(response.body.data).toHaveProperty("pagination")

      expect(Array.isArray(response.body.data.orders)).toBe(true)

      const { pagination } = response.body.data
      expect(pagination).toHaveProperty("currentPage")
      expect(pagination).toHaveProperty("totalPages")
      expect(pagination).toHaveProperty("totalOrders")
      expect(pagination).toHaveProperty("hasNext")
      expect(pagination).toHaveProperty("hasPrev")
    })

    it("should support pagination parameters", async () => {
      const response = await request(app)
        .get("/api/admin/orders?page=1&limit=5")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)
      expect(response.body.data.orders.length).toBeLessThanOrEqual(5)
      expect(response.body.data.pagination.currentPage).toBe(1)
    })

    it("should support status filtering", async () => {
      const response = await request(app)
        .get("/api/admin/orders?status=completed")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)

      // All returned orders should have 'completed' status
      response.body.data.orders.forEach((order: any) => {
        expect(order.status).toBe("completed")
      })
    })

    it("should sort orders by creation date (newest first)", async () => {
      const response = await request(app)
        .get("/api/admin/orders")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)

      const orders = response.body.data.orders
      if (orders.length > 1) {
        for (let i = 0; i < orders.length - 1; i++) {
          const currentDate = new Date(orders[i].createdAt)
          const nextDate = new Date(orders[i + 1].createdAt)
          expect(currentDate.getTime()).toBeGreaterThanOrEqual(
            nextDate.getTime()
          )
        }
      }
    })
  })

  describe("GET /api/admin/products", () => {
    it("should return products with statistics", async () => {
      const response = await request(app)
        .get("/api/admin/products")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)

      // Check that each product has additional stats
      response.body.data.forEach((product: any) => {
        expect(product).toHaveProperty("id")
        expect(product).toHaveProperty("name")
        expect(product).toHaveProperty("price")
        expect(product).toHaveProperty("stockQuantity")
        expect(product).toHaveProperty("totalSold")
        expect(product).toHaveProperty("totalRevenue")
        expect(product).toHaveProperty("lowStock")

        expect(typeof product.stockQuantity).toBe("number")
        expect(typeof product.totalSold).toBe("number")
        expect(typeof product.totalRevenue).toBe("number")
        expect(typeof product.lowStock).toBe("boolean")
      })
    })
  })

  describe("PUT /api/admin/products/:id/stock", () => {
    it("should update product stock", async () => {
      const response = await request(app)
        .put("/api/admin/products/1/stock")
        .set("X-Admin-Token", adminToken)
        .send({ quantity: 50 })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty("productId", "1")
      expect(response.body.data).toHaveProperty("newStockQuantity", 50)
      expect(response.body.data).toHaveProperty("message")
    })

    it("should return 400 for invalid quantity", async () => {
      const response = await request(app)
        .put("/api/admin/products/1/stock")
        .set("X-Admin-Token", adminToken)
        .send({ quantity: -5 })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Invalid quantity")
    })

    it("should return 400 for non-numeric quantity", async () => {
      const response = await request(app)
        .put("/api/admin/products/1/stock")
        .set("X-Admin-Token", adminToken)
        .send({ quantity: "invalid" })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Invalid quantity")
    })
  })

  describe("GET /api/admin/analytics", () => {
    it("should return analytics data", async () => {
      const response = await request(app)
        .get("/api/admin/analytics")
        .set("X-Admin-Token", adminToken)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty("monthlySales")
      expect(response.body.data).toHaveProperty("categoryStats")
      expect(response.body.data).toHaveProperty("customerStats")

      expect(Array.isArray(response.body.data.monthlySales)).toBe(true)
      expect(Array.isArray(response.body.data.categoryStats)).toBe(true)
      expect(typeof response.body.data.customerStats).toBe("object")

      // Check monthly sales structure
      response.body.data.monthlySales.forEach((month: any) => {
        expect(month).toHaveProperty("month")
        expect(month).toHaveProperty("revenue")
        expect(month).toHaveProperty("orders")
        expect(typeof month.revenue).toBe("number")
        expect(typeof month.orders).toBe("number")
      })

      // Check category stats structure
      response.body.data.categoryStats.forEach((category: any) => {
        expect(category).toHaveProperty("category")
        expect(category).toHaveProperty("revenue")
        expect(category).toHaveProperty("quantity")
        expect(typeof category.revenue).toBe("number")
        expect(typeof category.quantity).toBe("number")
      })

      // Check customer stats structure
      const { customerStats } = response.body.data
      expect(customerStats).toHaveProperty("totalCustomers")
      expect(customerStats).toHaveProperty("repeatCustomers")
      expect(customerStats).toHaveProperty("averageOrdersPerCustomer")
      expect(typeof customerStats.totalCustomers).toBe("number")
      expect(typeof customerStats.repeatCustomers).toBe("number")
      expect(typeof customerStats.averageOrdersPerCustomer).toBe("number")
    })
  })
})
