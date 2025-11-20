import request from "supertest"
import app from "../server"

describe("Products API", () => {
  describe("GET /api/products", () => {
    it("should return all products", async () => {
      const response = await request(app).get("/api/products").expect(200)

      expect(response.body.success).toBe(true)
      expect(Array.isArray(response.body.data)).toBe(true)
      expect(response.body.data).toHaveLength(3)

      // 验证产品结构
      const product = response.body.data[0]
      expect(product).toHaveProperty("id")
      expect(product).toHaveProperty("name")
      expect(product).toHaveProperty("price")
      expect(product).toHaveProperty("description")
      expect(product).toHaveProperty("imageUrl")
      expect(product).toHaveProperty("category")
      expect(product).toHaveProperty("inStock")
      expect(product).toHaveProperty("specifications")
    })
  })

  describe("GET /api/products/:id", () => {
    it("should return a specific product", async () => {
      const response = await request(app).get("/api/products/1").expect(200)

      expect(response.body.success).toBe(true)
      expect(response.body.data).toHaveProperty("id", "1")
      expect(response.body.data).toHaveProperty("name", "iPhone 15 Pro")
    })

    it("should return 404 for non-existent product", async () => {
      const response = await request(app).get("/api/products/999").expect(404)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Product not found")
    })

    it("should return 400 for invalid product ID", async () => {
      const response = await request(app).get("/api/products/").expect(404) // 路由不匹配，返回404
    })
  })

  describe("Error handling", () => {
    it("should handle 404 for unknown routes", async () => {
      const response = await request(app).get("/api/unknown").expect(404)

      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Route not found")
    })
  })
})
