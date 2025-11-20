import React, { useState, useEffect } from "react"
import ProductCard from "../components/ProductCard"
import { Product } from "../types"
import { apiService } from "../services/api"
import { AlertCircle } from "lucide-react"
import { useErrorHandler } from "../hooks/useErrorHandler"

const ProductList: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { handleAsyncError } = useErrorHandler()

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      setError(null)

      const result = await handleAsyncError(
        () => apiService.getProducts(),
        "ProductList.fetchProducts",
        {
          showToast: false, // 我们会在UI中显示错误
          retryCount: 2,
          retryDelay: 1000,
        }
      )

      if (result) {
        setProducts(result)
      } else {
        setError("获取产品列表失败，请稍后重试")
      }

      setLoading(false)
    }

    fetchProducts()
  }, [handleAsyncError])

  if (loading) {
    return (
      <div className="animate-fade-in">
        <div className="mb-8">
          <div className="h-8 bg-gray-200 rounded-lg w-48 mb-2 skeleton"></div>
          <div className="h-4 bg-gray-200 rounded w-64 skeleton"></div>
        </div>

        <div className="grid-responsive">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="bg-white rounded-xl shadow-soft overflow-hidden animate-pulse"
            >
              <div className="aspect-square bg-gray-200"></div>
              <div className="p-5 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-16"></div>
                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-full"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
                <div className="flex justify-between items-center">
                  <div className="h-6 bg-gray-200 rounded w-20"></div>
                  <div className="h-8 w-8 bg-gray-200 rounded-full"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-64 animate-fade-in">
        <div className="bg-red-50 rounded-full p-4 mb-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">加载失败</h3>
        <p className="text-gray-600 text-center mb-4">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors focus-ring"
        >
          重新加载
        </button>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      {/* 页面标题 */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold text-gradient mb-4">精选产品</h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          发现我们为您精心挑选的优质产品，每一件都经过严格筛选
        </p>
        <div className="mt-6 w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full"></div>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-16">
          <div className="bg-gray-50 rounded-full p-6 w-24 h-24 mx-auto mb-6 flex items-center justify-center">
            <svg
              className="w-12 h-12 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">暂无产品</h3>
          <p className="text-gray-600">我们正在努力为您准备更多精彩产品</p>
        </div>
      ) : (
        <>
          {/* 产品统计 */}
          <div className="mb-8 flex items-center justify-between">
            <p className="text-gray-600">
              共找到{" "}
              <span className="font-semibold text-gray-900">
                {products.length}
              </span>{" "}
              件产品
            </p>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <span>按推荐排序</span>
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
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </div>

          {/* 产品网格 */}
          <div className="grid-responsive">
            {products.map((product, index) => (
              <div
                key={product.id}
                style={{ animationDelay: `${index * 0.1}s` }}
                className="animate-fade-in"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>

          {/* 底部提示 */}
          <div className="mt-16 text-center">
            <div className="inline-flex items-center space-x-2 text-gray-500">
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></div>
              <span className="text-sm">已显示所有产品</span>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default ProductList
