import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ToastProvider } from "./context/ToastContext"
import ErrorBoundary from "./components/ErrorBoundary"
import Header from "./components/Header"
import ProductList from "./pages/ProductList"
import ProductDetail from "./pages/ProductDetail"
import Cart from "./pages/Cart"
import AdminDashboard from "./pages/AdminDashboard"
import NotFound from "./pages/NotFound"
import Toast from "./components/Toast"
import { useToast } from "./hooks/useToast"
import { useNetworkStatus } from "./hooks/useNetworkStatus"

function AppContent() {
  const { toasts, removeToast } = useToast()
  const { isOnline } = useNetworkStatus()

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        {/* 离线状态提示 */}
        {!isOnline && (
          <div className="bg-red-600 text-white text-center py-2 px-4 text-sm">
            <span className="font-medium">网络连接已断开</span>
            <span className="ml-2">部分功能可能无法正常使用</span>
          </div>
        )}

        <Header />
        <main className="container mx-auto px-4 py-8">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<ProductList />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </main>

        {/* Toast 通知 */}
        <div className="fixed top-4 right-4 z-50 space-y-2">
          {toasts.map((toast) => (
            <Toast
              key={toast.id}
              type={toast.type}
              message={toast.message}
              onClose={() => removeToast(toast.id)}
            />
          ))}
        </div>
      </div>
    </Router>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App
