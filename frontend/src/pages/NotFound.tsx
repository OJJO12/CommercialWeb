import React from "react"
import { Link, useNavigate } from "react-router-dom"
import { Home, ArrowLeft, Search } from "lucide-react"

const NotFound: React.FC = () => {
  const navigate = useNavigate()

  const handleGoBack = () => {
    if (window.history.length > 1) {
      navigate(-1)
    } else {
      navigate("/")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center animate-fade-in">
        {/* 404 数字 */}
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-gradient mb-4">404</h1>
          <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-600 mx-auto rounded-full"></div>
        </div>

        {/* 错误信息 */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">页面不存在</h2>
          <p className="text-gray-600 leading-relaxed">
            很抱歉，您访问的页面不存在或已被移动。
            <br />
            请检查网址是否正确，或返回首页继续浏览。
          </p>
        </div>

        {/* 操作按钮 */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/"
              className="flex-1 flex items-center justify-center px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-colored focus-ring"
            >
              <Home className="h-4 w-4 mr-2" />
              返回首页
            </Link>

            <button
              type="button"
              onClick={handleGoBack}
              className="flex-1 flex items-center justify-center px-6 py-3 border-2 border-gray-200 text-gray-700 rounded-xl font-semibold hover:border-blue-500 hover:text-blue-600 transition-colors focus-ring"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回上页
            </button>
          </div>

          {/* 搜索建议 */}
          <div className="pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500 mb-3">
              或者尝试搜索您需要的内容：
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索产品..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const query = (e.target as HTMLInputElement).value.trim()
                    if (query) {
                      navigate(`/?search=${encodeURIComponent(query)}`)
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* 装饰元素 */}
        <div className="mt-12 flex justify-center space-x-2">
          <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
          <div
            className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-2 h-2 bg-pink-400 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>

        {/* 帮助链接 */}
        <div className="mt-8 text-sm text-gray-500">
          <p>需要帮助？</p>
          <div className="flex justify-center space-x-4 mt-2">
            <Link to="/help" className="hover:text-blue-600 transition-colors">
              帮助中心
            </Link>
            <span>•</span>
            <Link
              to="/contact"
              className="hover:text-blue-600 transition-colors"
            >
              联系我们
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFound
