import React, { useState, useEffect } from "react"
import {
  DollarSign,
  ShoppingBag,
  Users,
  TrendingUp,
  Package,
  AlertTriangle,
  RefreshCw,
  BarChart3,
} from "lucide-react"
import { apiService } from "../services/api"
import { useToast } from "../hooks/useToast"
import SalesChart from "../components/SalesChart"
import OrderList from "../components/OrderList"

interface DashboardData {
  totalRevenue: number
  totalOrders: number
  averageOrderValue: number
  topSellingProducts: Array<{
    productId: string
    productName: string
    quantitySold: number
    revenue: number
    ordersCount: number
  }>
  productStats: Array<{
    productId: string
    productName: string
    quantitySold: number
    revenue: number
    ordersCount: number
  }>
  dailySales: Array<{
    date: string
    revenue: number
    orders: number
  }>
}

interface OrdersData {
  orders: Array<{
    id: string
    customerId: string
    items: Array<{
      productId: string
      product: {
        id: string
        name: string
        price: number
      }
      quantity: number
      subtotal: number
    }>
    total: number
    createdAt: string
    status: "pending" | "completed" | "cancelled" | "shipped"
  }>
  pagination: {
    currentPage: number
    totalPages: number
    totalOrders: number
    hasNext: boolean
    hasPrev: boolean
  }
}

interface ProductData {
  id: string
  name: string
  price: number
  stockQuantity: number
  totalSold: number
  totalRevenue: number
  lowStock: boolean
}

const AdminDashboard: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [ordersData, setOrdersData] = useState<OrdersData | null>(null)
  const [productsData, setProductsData] = useState<ProductData[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [activeTab, setActiveTab] = useState<
    "overview" | "orders" | "products"
  >("overview")
  const { showToast } = useToast()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
    }).format(price)
  }

  const loadDashboardData = async () => {
    try {
      const data = await apiService.getDashboardData()
      setDashboardData(data)
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
      showToast("加载仪表板数据失败", "error")
    }
  }

  const loadOrdersData = async () => {
    try {
      const data = await apiService.getAdminOrders(1, 10)
      setOrdersData(data)
    } catch (error) {
      console.error("Failed to load orders data:", error)
      showToast("加载订单数据失败", "error")
    }
  }

  const loadProductsData = async () => {
    try {
      const data = await apiService.getAdminProducts()
      setProductsData(data)
    } catch (error) {
      console.error("Failed to load products data:", error)
      showToast("加载产品数据失败", "error")
    }
  }

  const loadAllData = async () => {
    setLoading(true)
    try {
      await Promise.all([
        loadDashboardData(),
        loadOrdersData(),
        loadProductsData(),
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      await loadAllData()
      showToast("数据已刷新", "success")
    } finally {
      setRefreshing(false)
    }
  }

  useEffect(() => {
    loadAllData()
  }, [])

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">管理后台</h1>
          <div className="animate-spin">
            <RefreshCw className="h-5 w-5 text-gray-400" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-lg shadow-sm border p-6 animate-pulse"
            >
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 页面标题和刷新按钮 */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">管理后台</h1>
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          <span>刷新数据</span>
        </button>
      </div>

      {/* 标签页导航 */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "overview"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>概览</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "orders"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <ShoppingBag className="h-4 w-4" />
              <span>订单管理</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("products")}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === "products"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center space-x-2">
              <Package className="h-4 w-4" />
              <span>产品管理</span>
            </div>
          </button>
        </nav>
      </div>

      {/* 概览标签页 */}
      {activeTab === "overview" && dashboardData && (
        <div className="space-y-6">
          {/* 统计卡片 */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">总销售额</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatPrice(dashboardData.totalRevenue)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingBag className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">订单数量</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {dashboardData.totalOrders}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">
                    平均订单价值
                  </p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {formatPrice(dashboardData.averageOrderValue)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">热销产品</p>
                  <p className="text-2xl font-semibold text-gray-900">
                    {dashboardData.topSellingProducts.length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 图表和热销产品 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <SalesChart data={dashboardData.dailySales} title="近7天销售趋势" />

            <div className="bg-white rounded-lg shadow-sm border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                热销产品
              </h3>
              <div className="space-y-4">
                {dashboardData.topSellingProducts
                  .slice(0, 5)
                  .map((product, index) => (
                    <div
                      key={product.productId}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-blue-600">
                            #{index + 1}
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {product.productName}
                          </p>
                          <p className="text-xs text-gray-500">
                            销量: {product.quantitySold}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {formatPrice(product.revenue)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {product.ordersCount} 订单
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 订单管理标签页 */}
      {activeTab === "orders" && ordersData && (
        <div className="space-y-6">
          <OrderList orders={ordersData.orders} />

          {/* 分页信息 */}
          {ordersData.pagination.totalPages > 1 && (
            <div className="bg-white rounded-lg shadow-sm border p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-700">
                  共 {ordersData.pagination.totalOrders} 个订单， 第{" "}
                  {ordersData.pagination.currentPage} /{" "}
                  {ordersData.pagination.totalPages} 页
                </p>
                <div className="flex space-x-2">
                  <button
                    type="button"
                    disabled={!ordersData.pagination.hasPrev}
                    className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    上一页
                  </button>
                  <button
                    type="button"
                    disabled={!ordersData.pagination.hasNext}
                    className="px-3 py-1 text-sm border rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    下一页
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 产品管理标签页 */}
      {activeTab === "products" && (
        <div className="space-y-6">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                产品库存管理
              </h3>
            </div>

            <div className="divide-y divide-gray-200">
              {productsData.map((product) => (
                <div
                  key={product.id}
                  className="p-6 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h4 className="font-medium text-gray-900">
                          {product.name}
                        </h4>
                        {product.lowStock && (
                          <span className="flex items-center space-x-1 px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded-full">
                            <AlertTriangle className="h-3 w-3" />
                            <span>库存不足</span>
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">价格:</span>{" "}
                          {formatPrice(product.price)}
                        </div>
                        <div>
                          <span className="font-medium">库存:</span>{" "}
                          {product.stockQuantity}
                        </div>
                        <div>
                          <span className="font-medium">已售:</span>{" "}
                          {product.totalSold}
                        </div>
                        <div>
                          <span className="font-medium">收入:</span>{" "}
                          {formatPrice(product.totalRevenue)}
                        </div>
                      </div>
                    </div>

                    <div className="ml-4">
                      <button
                        type="button"
                        className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                        onClick={() => {
                          const newStock = prompt(
                            `更新 ${product.name} 的库存数量:`,
                            product.stockQuantity.toString()
                          )
                          if (newStock && !isNaN(Number(newStock))) {
                            apiService
                              .updateProductStock(product.id, Number(newStock))
                              .then(() => {
                                showToast("库存更新成功", "success")
                                loadProductsData()
                              })
                              .catch(() => {
                                showToast("库存更新失败", "error")
                              })
                          }
                        }}
                      >
                        更新库存
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
