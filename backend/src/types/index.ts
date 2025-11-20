// 产品接口
export interface Product {
  id: string
  name: string
  price: number
  description: string
  shortDescription: string
  imageUrl: string
  category: string
  inStock: boolean
  specifications: Record<string, string>
}

// 购物车项目接口
export interface CartItem {
  productId: string
  product: Product
  quantity: number
  subtotal: number
}

// 订单接口
export interface Order {
  id: string
  customerId: string
  items: CartItem[]
  total: number
  createdAt: string
  status: "pending" | "completed" | "cancelled" | "shipped"
}

// 产品销售统计接口
export interface ProductSales {
  productId: string
  productName: string
  quantity: number
  revenue: number
}

// 仪表板数据接口
export interface DashboardData {
  totalRevenue: number
  totalOrders: number
  topProducts: ProductSales[]
  recentOrders: Order[]
}

// API响应接口
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}
