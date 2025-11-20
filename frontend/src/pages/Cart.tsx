import React, { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { ShoppingBag, ArrowLeft, RefreshCw } from "lucide-react"
import { useCartStore } from "../store/cartStore"
import { useToast } from "../hooks/useToast"
import CartItem from "../components/CartItem"

const Cart: React.FC = () => {
  const { items, total, clearCart, syncWithServer, isLoading, error } =
    useCartStore()
  const { showToast } = useToast()
  const [clearLoading, setClearLoading] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
    }).format(price)
  }

  // 页面加载时同步购物车数据
  useEffect(() => {
    syncWithServer()
  }, [syncWithServer])

  // 显示错误提示
  useEffect(() => {
    if (error) {
      showToast(error, "error")
    }
  }, [error, showToast])

  const handleClearCart = async () => {
    if (window.confirm("确定要清空购物车吗？")) {
      setClearLoading(true)
      try {
        await clearCart()
        showToast("购物车已清空", "success")
      } catch (error) {
        console.error("Failed to clear cart:", error)
        showToast("清空购物车失败，请重试", "error")
      } finally {
        setClearLoading(false)
      }
    }
  }

  const handleSync = async () => {
    try {
      await syncWithServer()
      showToast("购物车已同步", "success")
    } catch (error) {
      console.error("Failed to sync cart:", error)
      showToast("同步失败，请重试", "error")
    }
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          购物车是空的
        </h2>
        <p className="text-gray-600 mb-6">还没有添加任何商品到购物车</p>
        <Link
          to="/"
          className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          继续购物
        </Link>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 页面标题 */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">购物车</h1>
        <div className="flex items-center space-x-4">
          <button
            type="button"
            onClick={handleSync}
            disabled={isLoading}
            className="flex items-center text-blue-600 hover:text-blue-700 transition-colors disabled:opacity-50"
            title="同步购物车"
          >
            <RefreshCw
              className={`h-4 w-4 mr-1 ${isLoading ? "animate-spin" : ""}`}
            />
            同步
          </button>
          <Link
            to="/"
            className="flex items-center text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            继续购物
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* 购物车商品列表 */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-sm border">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  商品清单 ({items.length} 件商品)
                </h2>
                {items.length > 0 && (
                  <button
                    type="button"
                    onClick={handleClearCart}
                    disabled={clearLoading || isLoading}
                    className="text-sm text-red-600 hover:text-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {clearLoading ? "清空中..." : "清空购物车"}
                  </button>
                )}
              </div>

              <div className="space-y-0">
                {items.map((item) => (
                  <CartItem key={item.productId} item={item} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 订单摘要 */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-sm border p-6 sticky top-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              订单摘要
            </h2>

            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">商品小计</span>
                <span className="text-gray-900">{formatPrice(total)}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">运费</span>
                <span className="text-gray-900">免费</span>
              </div>

              <div className="border-t pt-3">
                <div className="flex justify-between">
                  <span className="text-base font-semibold text-gray-900">
                    总计
                  </span>
                  <span className="text-lg font-bold text-blue-600">
                    {formatPrice(total)}
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              去结算
            </button>

            <p className="text-xs text-gray-500 text-center mt-3">
              点击结算即表示您同意我们的服务条款
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cart
