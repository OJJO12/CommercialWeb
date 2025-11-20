import fs from "fs"
import path from "path"
import { Product, Order } from "../types"
import { validateProduct, validateOrder } from "./validation"

// 加载产品数据
export function loadProducts(): Product[] {
  try {
    const filePath = path.join(__dirname, "../data/products.json")
    const data = fs.readFileSync(filePath, "utf-8")
    const products = JSON.parse(data)

    if (!Array.isArray(products)) {
      throw new Error("Products data must be an array")
    }

    const validProducts = products.filter(validateProduct)

    if (validProducts.length !== products.length) {
      console.warn("Some products failed validation and were filtered out")
    }

    return validProducts
  } catch (error) {
    console.error("Error loading products:", error)
    return []
  }
}

// 加载订单数据
export function loadOrders(): Order[] {
  try {
    const filePath = path.join(__dirname, "../data/orders.json")
    const data = fs.readFileSync(filePath, "utf-8")
    const orders = JSON.parse(data)

    if (!Array.isArray(orders)) {
      throw new Error("Orders data must be an array")
    }

    const validOrders = orders.filter(validateOrder)

    if (validOrders.length !== orders.length) {
      console.warn("Some orders failed validation and were filtered out")
    }

    return validOrders
  } catch (error) {
    console.error("Error loading orders:", error)
    return []
  }
}

// 根据ID查找产品
export function findProductById(id: string): Product | undefined {
  const products = loadProducts()
  return products.find((product) => product.id === id)
}

// 保存订单数据（简单实现，实际项目中应使用数据库）
export function saveOrder(order: Order): boolean {
  try {
    const orders = loadOrders()
    orders.push(order)

    const filePath = path.join(__dirname, "../data/orders.json")
    fs.writeFileSync(filePath, JSON.stringify(orders, null, 2))

    return true
  } catch (error) {
    console.error("Error saving order:", error)
    return false
  }
}
