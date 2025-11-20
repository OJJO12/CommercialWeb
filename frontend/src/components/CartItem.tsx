import React, { useState } from "react"
import { Minus, Plus, Trash2, Loader2 } from "lucide-react"
import { CartItem as CartItemType } from "../types"
import { useCartStore } from "../store/cartStore"
import { useToast } from "../hooks/useToast"

interface CartItemProps {
  item: CartItemType
}

const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { updateQuantity, removeItem, isLoading } = useCartStore()
  const { showToast } = useToast()
  const [localLoading, setLocalLoading] = useState(false)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("zh-CN", {
      style: "currency",
      currency: "CNY",
    }).format(price)
  }

  const handleQuantityChange = async (newQuantity: number) => {
    if (isLoading || localLoading) return

    setLocalLoading(true)
    try {
      if (newQuantity <= 0) {
        await removeItem(item.productId)
        showToast("商品已从购物车移除", "success")
      } else {
        await updateQuantity(item.productId, newQuantity)
        showToast("数量已更新", "success")
      }
    } catch (error) {
      console.error("Failed to update cart:", error)
      showToast("更新失败，请重试", "error")
    } finally {
      setLocalLoading(false)
    }
  }

  const handleRemove = async () => {
    if (isLoading || localLoading) return

    setLocalLoading(true)
    try {
      await removeItem(item.productId)
      showToast("商品已从购物车移除", "success")
    } catch (error) {
      console.error("Failed to remove item:", error)
      showToast("移除失败，请重试", "error")
    } finally {
      setLocalLoading(false)
    }
  }

  return (
    <div className="flex items-center space-x-4 py-4 border-b border-gray-200">
      {/* 产品图片 */}
      <div className="flex-shrink-0 w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
        <img
          src={item.product.imageUrl}
          alt={item.product.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* 产品信息 */}
      <div className="flex-1 min-w-0">
        <h3 className="text-sm font-medium text-gray-900 truncate">
          {item.product.name}
        </h3>
        <p className="text-sm text-gray-500 truncate">
          {item.product.shortDescription}
        </p>
        <p className="text-sm font-medium text-gray-900">
          {formatPrice(item.product.price)}
        </p>
      </div>

      {/* 数量控制 */}
      <div className="flex items-center space-x-2">
        <button
          type="button"
          onClick={() => handleQuantityChange(item.quantity - 1)}
          disabled={isLoading || localLoading}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="减少数量"
        >
          {localLoading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Minus className="h-3 w-3" />
          )}
        </button>

        <span className="w-8 text-center text-sm font-medium">
          {item.quantity}
        </span>

        <button
          type="button"
          onClick={() => handleQuantityChange(item.quantity + 1)}
          disabled={isLoading || localLoading}
          className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="增加数量"
        >
          {localLoading ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <Plus className="h-3 w-3" />
          )}
        </button>
      </div>

      {/* 小计 */}
      <div className="text-sm font-medium text-gray-900 w-20 text-right">
        {formatPrice(item.subtotal)}
      </div>

      {/* 删除按钮 */}
      <button
        type="button"
        onClick={handleRemove}
        disabled={isLoading || localLoading}
        className="text-red-500 hover:text-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        title="移除商品"
      >
        {localLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Trash2 className="h-4 w-4" />
        )}
      </button>
    </div>
  )
}

export default CartItem
