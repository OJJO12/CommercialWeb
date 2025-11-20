import React, { useState } from "react"
import { ShoppingCart, Loader2 } from "lucide-react"
import { Product } from "../types"
import { useCartStore } from "../store/cartStore"
import { useToast } from "../hooks/useToast"

interface AddToCartButtonProps {
  product: Product
  quantity?: number
  className?: string
  disabled?: boolean
}

const AddToCartButton: React.FC<AddToCartButtonProps> = ({
  product,
  quantity = 1,
  className = "",
  disabled = false,
}) => {
  const { addItem, isLoading } = useCartStore()
  const { showToast } = useToast()
  const [localLoading, setLocalLoading] = useState(false)

  const handleAddToCart = async () => {
    if (!product.inStock || disabled || isLoading || localLoading) return

    setLocalLoading(true)
    try {
      await addItem(product, quantity)
      showToast(`${product.name} 已添加到购物车`, "success")
    } catch (error) {
      console.error("Failed to add to cart:", error)
      showToast("添加到购物车失败，请重试", "error")
    } finally {
      setLocalLoading(false)
    }
  }

  const loading = isLoading || localLoading

  return (
    <button
      type="button"
      onClick={handleAddToCart}
      disabled={disabled || loading || !product.inStock}
      className={`
        flex items-center justify-center px-4 py-2 rounded-lg font-medium transition-colors
        ${
          product.inStock && !disabled
            ? "bg-blue-600 text-white hover:bg-blue-700"
            : "bg-gray-300 text-gray-500 cursor-not-allowed"
        }
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin mr-2" />
      ) : (
        <ShoppingCart className="h-4 w-4 mr-2" />
      )}
      {loading ? "添加中..." : product.inStock ? "添加到购物车" : "缺货"}
    </button>
  )
}

export default AddToCartButton
