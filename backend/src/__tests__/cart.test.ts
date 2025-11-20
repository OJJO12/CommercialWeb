import request from "supertest"
import express from "express"
import cartRoutes from "../routes/cart"
import { errorHandler } from "../middleware/errorHandler"

const app = express()
app.use(express.json())
app.use("/api/cart", cartRoutes)
app.use(errorHandler)

describe("Cart API Integration Tests", () => {
  const sessionId = "test-session-123"

  beforeEach(async () => {
    // Clear cart storage before each test
    await request(app).delete("/api/cart/clear").set("X-Session-Id", sessionId)
  })

  describe("POST /api/cart/add", () => {
    it("should add a product to cart", async () => {
      const response = await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 2,
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.message).toBe(
        "Product added to cart successfully"
      )
      expect(response.body.data.cart).toHaveLength(1)
      expect(response.body.data.cart[0].productId).toBe("1")
      expect(response.body.data.cart[0].quantity).toBe(2)
    })

    it("should return 400 for invalid product ID", async () => {
      const response = await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "",
          quantity: 1,
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Invalid product ID")
    })

    it("should return 400 for invalid quantity", async () => {
      const response = await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 0,
        })

      expect(response.status).toBe(400)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Invalid quantity")
    })

    it("should return 404 for non-existent product", async () => {
      const response = await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "non-existent",
          quantity: 1,
        })

      expect(response.status).toBe(404)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Product not found")
    })

    it("should update quantity for existing product", async () => {
      // Add product first time
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 1,
        })

      // Add same product again
      const response = await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 2,
        })

      expect(response.status).toBe(200)
      expect(response.body.data.cart).toHaveLength(1)
      expect(response.body.data.cart[0].quantity).toBe(3) // 1 + 2
    })
  })

  describe("GET /api/cart", () => {
    it("should return empty cart for new session", async () => {
      const response = await request(app)
        .get("/api/cart")
        .set("X-Session-Id", "new-session")

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.items).toHaveLength(0)
      expect(response.body.data.total).toBe(0)
    })

    it("should return cart with items", async () => {
      // Add items to cart first
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 2,
        })

      const response = await request(app)
        .get("/api/cart")
        .set("X-Session-Id", sessionId)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.items).toHaveLength(1)
      expect(response.body.data.total).toBeGreaterThan(0)
    })
  })

  describe("PUT /api/cart/update", () => {
    beforeEach(async () => {
      // Add a product to cart before each test
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 1,
        })
    })

    it("should update item quantity", async () => {
      const response = await request(app)
        .put("/api/cart/update")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 5,
        })

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.items[0].quantity).toBe(5)
    })

    it("should return 404 for non-existent item", async () => {
      const response = await request(app)
        .put("/api/cart/update")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "non-existent",
          quantity: 2,
        })

      expect(response.status).toBe(404)
      expect(response.body.success).toBe(false)
      expect(response.body.error).toBe("Item not found in cart")
    })
  })

  describe("DELETE /api/cart/remove/:productId", () => {
    beforeEach(async () => {
      // Add products to cart before each test
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 1,
        })

      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "2",
          quantity: 2,
        })
    })

    it("should remove item from cart", async () => {
      const response = await request(app)
        .delete("/api/cart/remove/1")
        .set("X-Session-Id", sessionId)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.items).toHaveLength(1)
      expect(response.body.data.items[0].productId).toBe("2")
    })

    it("should return success even for non-existent item", async () => {
      const response = await request(app)
        .delete("/api/cart/remove/non-existent")
        .set("X-Session-Id", sessionId)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      // Should still have 2 items since non-existent item wasn't removed
      expect(response.body.data.items).toHaveLength(2)
    })
  })

  describe("DELETE /api/cart/clear", () => {
    beforeEach(async () => {
      // Add products to cart before test
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", sessionId)
        .send({
          productId: "1",
          quantity: 1,
        })
    })

    it("should clear all items from cart", async () => {
      const response = await request(app)
        .delete("/api/cart/clear")
        .set("X-Session-Id", sessionId)

      expect(response.status).toBe(200)
      expect(response.body.success).toBe(true)
      expect(response.body.data.message).toBe("Cart cleared successfully")

      // Verify cart is empty
      const getResponse = await request(app)
        .get("/api/cart")
        .set("X-Session-Id", sessionId)

      expect(getResponse.body.data.items).toHaveLength(0)
      expect(getResponse.body.data.total).toBe(0)
    })
  })

  describe("Session isolation", () => {
    it("should maintain separate carts for different sessions", async () => {
      const session1 = "session-1"
      const session2 = "session-2"

      // Add item to session 1
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", session1)
        .send({
          productId: "1",
          quantity: 1,
        })

      // Add different item to session 2
      await request(app)
        .post("/api/cart/add")
        .set("X-Session-Id", session2)
        .send({
          productId: "2",
          quantity: 2,
        })

      // Check session 1 cart
      const response1 = await request(app)
        .get("/api/cart")
        .set("X-Session-Id", session1)

      expect(response1.body.data.items).toHaveLength(1)
      expect(response1.body.data.items[0].productId).toBe("1")

      // Check session 2 cart
      const response2 = await request(app)
        .get("/api/cart")
        .set("X-Session-Id", session2)

      expect(response2.body.data.items).toHaveLength(1)
      expect(response2.body.data.items[0].productId).toBe("2")
    })
  })
})
