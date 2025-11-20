import React, { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { ArrowLeft, ShoppingCart, Loader2, AlertCircle } from "lucide-react"
import { Product } from "../types"
import { apiService } from "../services/api"
import { useCartStore } from "../store/cartStore"

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addItem } = useCartStore()

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [addingToCart, setAddingToCart] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError("产品ID无效")
        setLoading(false)
        return
      }

      try {
        setLoading(true)
        setError(null)
        const data = await apiService.getProduct(id)
        setProduct(data)
      } catch (err) {
        setError(err instanceof Error ? err.message : "获取产品详情失败")
      } finally {
        setLoading(false)
      }
    }

    fetchProduct()
  }, [id])

  const handleAddToCart = async () => {
    if (!product) return

    setAddingToCart(true)
    try {
      addItem(product, quantity)
      // 使用更好的成功提示
      const event = new CustomEvent("showToast", {
        detail: {
          type: "success",
          message: `已将 ${product.name} 添加到购物车！`,
        },
      })
      window.dispatchEvent(event)
    } catch (err) {
      const event = new CustomEvent("showToast", {
        detail: { type: "error", message: "添加到购物车失败，请重试" },
      })
      window.dispatchEvent(event)
    } finally {
      setAddingToCart(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
    }).format(price)
  }

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center mb-6">
          <div className="h-4 w-4 bg-gray-200 rounded mr-2 skeleton"></div>
          <div className="h-4 bg-gray-200 rounded w-24 skeleton"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="aspect-square bg-gray-200 rounded-xl skeleton"></div>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="h-8 bg-gray-200 rounded w-3/4 skeleton"></div>
              <div className="h-4 bg-gray-200 rounded w-1/4 skeleton"></div>
            </div>
            <div className="h-8 bg-gray-200 rounded w-1/3 skeleton"></div>
            <div className="h-6 bg-gray-200 rounded w-16 skeleton"></div>
            <div className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-full skeleton"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6 skeleton"></div>
              <div className="h-4 bg-gray-200 rounded w-4/6 skeleton"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-64 animate-fade-in">
        <div className="bg-red-50 rounded-full p-4 mb-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">加载失败</h3>
        <p className="text-gray-600 text-center mb-4">
          {error || "产品不存在"}
        </p>
        <button
          type="button"
          onClick={() => navigate("/")}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus-ring"
        >
          返回首页
        </button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* 返回按钮 */}
      <button
        type="button"
        onClick={() => navigate("/")}
        className="flex items-center text-gray-600 hover:text-blue-600 mb-8 transition-colors group focus-ring rounded-lg p-2 -m-2"
      >
        <ArrowLeft className="h-4 w-4 mr-2 group-hover:-translate-x-1 transition-transform" />
        返回产品列表
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* 产品图片 */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-2xl bg-gray-100 shadow-soft group">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          </div>

          {/* 图片缩略图 */}
          <div className="flex space-x-2">
            {[...Array(3)].map((_, index) => (
              <div
                key={index}
                className="w-20 h-20 rounded-lg overflow-hidden bg-gray-100 opacity-60 hover:opacity-100 transition-opacity cursor-pointer"
              >
                <img
                  src={product.imageUrl}
                  alt={`${product.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>

        {/* 产品信息 */}
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                {product.category}
              </span>
              <div
                className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                  product.inStock
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full mr-2 ${
                    product.inStock ? "bg-green-500" : "bg-red-500"
                  }`}
                ></div>
                {product.inStock ? "有货" : "缺货"}
              </div>
            </div>

            <h1 className="text-4xl font-bold text-gray-900 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline space-x-2">
              <span className="text-4xl font-bold text-blue-600">
                {formatPrice(product.price)}
              </span>
              <span className="text-lg text-gray-500 line-through">
                {formatPrice(product.price * 1.2)}
              </span>
              <span className="text-sm font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                限时优惠
              </span>
            </div>
          </div>

          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
              <svg
                className="w-5 h-5 mr-2 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              产品描述
            </h3>
            <p className="text-gray-700 leading-relaxed">
              {product.description}
            </p>
          </div>

          {/* 产品规格 */}
          <div className="bg-white rounded-xl border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <svg
                className="w-5 h-5 mr-2 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              产品规格
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {Object.entries(product.specifications).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between items-center py-3 px-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="text-gray-600 font-medium">{key}</span>
                  <span className="text-gray-900 font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 购买选项 */}
          {product.inStock && (
            <div className="bg-white rounded-xl border border-gray-100 p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  选择数量
                </label>
                <div className="flex items-center space-x-4">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-blue-500 hover:text-blue-600 transition-colors focus-ring"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 12H4"
                      />
                    </svg>
                  </button>
                  <span className="w-16 text-center font-bold text-xl">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-10 h-10 rounded-full border-2 border-gray-200 flex items-center justify-center hover:border-blue-500 hover:text-blue-600 transition-colors focus-ring"
                  >
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 px-6 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-200 shadow-colored btn-hover focus-ring"
                >
                  {addingToCart ? (
                    <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  ) : (
                    <ShoppingCart className="h-5 w-5 mr-2" />
                  )}
                  {addingToCart ? "添加中..." : "立即加入购物车"}
                </button>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    className="py-3 px-4 border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:border-blue-500 hover:text-blue-600 transition-colors focus-ring"
                  >
                    收藏商品
                  </button>
                  <button
                    type="button"
                    className="py-3 px-4 border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:border-blue-500 hover:text-blue-600 transition-colors focus-ring"
                  >
                    分享商品
                  </button>
                </div>
              </div>

              {/* 购买保障 */}
              <div className="border-t pt-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="flex flex-col items-center space-y-1">
                    <svg
                      className="w-6 h-6 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span className="text-xs text-gray-600">正品保证</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <svg
                      className="w-6 h-6 text-blue-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                    <span className="text-xs text-gray-600">快速发货</span>
                  </div>
                  <div className="flex flex-col items-center space-y-1">
                    <svg
                      className="w-6 h-6 text-purple-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                    <span className="text-xs text-gray-600">售后无忧</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!product.inStock && (
            <div className="bg-gray-50 rounded-xl p-6 text-center">
              <svg
                className="w-12 h-12 text-gray-400 mx-auto mb-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2 2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-2.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 009.586 13H7"
                />
              </svg>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                商品暂时缺货
              </h3>
              <p className="text-gray-600 mb-4">
                该商品目前库存不足，请关注补货通知
              </p>
              <button
                type="button"
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors focus-ring"
              >
                到货通知
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetail
