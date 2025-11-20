import { Product, CartItem, Order } from "../types"

// 验证产品数据
export function validateProduct(product: any): product is Product {
  return (
    typeof product.id === "string" &&
    typeof product.name === "string" &&
    typeof product.price === "number" &&
    product.price > 0 &&
    typeof product.description === "string" &&
    typeof product.shortDescription === "string" &&
    typeof product.imageUrl === "string" &&
    typeof product.category === "string" &&
    typeof product.inStock === "boolean" &&
    typeof product.specifications === "object"
  )
}

// 验证购物车项目数据
export function validateCartItem(item: any): item is CartItem {
  return (
    typeof item.productId === "string" &&
    validateProduct(item.product) &&
    typeof item.quantity === "number" &&
    item.quantity > 0 &&
    typeof item.subtotal === "number" &&
    item.subtotal > 0
  )
}

// 验证订单数据
export function validateOrder(order: any): order is Order {
  return (
    typeof order.id === "string" &&
    typeof order.customerId === "string" &&
    Array.isArray(order.items) &&
    order.items.every(validateCartItem) &&
    typeof order.total === "number" &&
    order.total > 0 &&
    typeof order.createdAt === "string" &&
    ["pending", "completed", "cancelled", "shipped"].includes(order.status)
  )
}

// 验证产品ID
export function validateProductId(id: any): id is string {
  return typeof id === "string" && id.length > 0
}

// 验证数量
export function validateQuantity(quantity: any): quantity is number {
  return (
    typeof quantity === "number" && quantity > 0 && Number.isInteger(quantity)
  )
}
