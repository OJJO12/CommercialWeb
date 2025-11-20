import React from "react"
import { Package, Clock, CheckCircle, XCircle, Truck } from "lucide-react"

interface OrderItem {
  productId: string
  product: {
    id: string
    name: string
    price: number
  }
  quantity: number
  subtotal: number
}

interface Order {
  id: string
  customerId: string
  items: OrderItem[]
  total: number
  createdAt: string
  status: "pending" | "completed" | "cancelled" | "shipped"
}

interface OrderListProps {
  orders: Order[]
  loading?: boolean
}

const OrderList: React.FC<OrderListProps> = ({ orders, loading = false }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
    }).format(price)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("zh-CN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case "cancelled":
        return <XCircle className="h-4 w-4 text-red-500" />
      case "shipped":
        return <Truck className="h-4 w-4 text-blue-500" />
      default:
        return <Package className="h-4 w-4 text-gray-500" />
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "待处理"
      case "completed":
        return "已完成"
      case "cancelled":
        return "已取消"
      case "shipped":
        return "已发货"
      default:
        return "未知"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "completed":
        return "bg-green-100 text-green-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      case "shipped":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">订单列表</h3>
        <div className="space-y-4">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="flex items-center space-x-4">
                <div className="h-4 w-4 bg-gray-200 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
                <div className="h-6 w-16 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">订单列表</h3>
        <div className="text-center py-8">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">暂无订单数据</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <div className="p-6 border-b">
        <h3 className="text-lg font-semibold text-gray-900">订单列表</h3>
      </div>

      <div className="divide-y divide-gray-200">
        {orders.map((order) => (
          <div
            key={order.id}
            className="p-6 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  {getStatusIcon(order.status)}
                  <span className="font-medium text-gray-900">
                    订单 #{order.id}
                  </span>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(
                      order.status
                    )}`}
                  >
                    {getStatusText(order.status)}
                  </span>
                </div>

                <div className="text-sm text-gray-600 mb-2">
                  客户ID: {order.customerId} • {formatDate(order.createdAt)}
                </div>

                <div className="space-y-1">
                  {order.items.map((item, index) => (
                    <div key={index} className="text-sm text-gray-700">
                      {item.product.name} × {item.quantity} ={" "}
                      {formatPrice(item.subtotal)}
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-right">
                <div className="text-lg font-semibold text-gray-900">
                  {formatPrice(order.total)}
                </div>
                <div className="text-sm text-gray-500">
                  {order.items.length} 件商品
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default OrderList
