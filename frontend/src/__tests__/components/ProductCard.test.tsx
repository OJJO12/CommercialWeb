import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent } from "@testing-library/react"
import { BrowserRouter } from "react-router-dom"
import ProductCard from "../../components/ProductCard"
import { Product } from "../../types"

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom")
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

const mockProduct: Product = {
  id: "1",
  name: "测试产品",
  shortDescription: "测试产品描述",
  description: "完整的测试产品描述",
  price: 99.99,
  imageUrl: "https://example.com/image.jpg",
  category: "测试分类",
  inStock: true,
  specifications: {
    brand: "测试品牌",
    model: "TEST-001",
    color: "白色",
  },
}

const renderProductCard = (product: Product = mockProduct) => {
  return render(
    <BrowserRouter>
      <ProductCard product={product} />
    </BrowserRouter>
  )
}

describe("ProductCard", () => {
  beforeEach(() => {
    mockNavigate.mockClear()
  })

  it("renders product information correctly", () => {
    renderProductCard()

    expect(screen.getByText("测试产品")).toBeInTheDocument()
    expect(screen.getByText("测试产品描述")).toBeInTheDocument()
    expect(screen.getByText("测试分类")).toBeInTheDocument()
    expect(screen.getByText("有货")).toBeInTheDocument()
    expect(screen.getByText("¥99.99")).toBeInTheDocument()
  })

  it("displays out of stock status correctly", () => {
    const outOfStockProduct = { ...mockProduct, inStock: false }
    renderProductCard(outOfStockProduct)

    expect(screen.getByText("缺货")).toBeInTheDocument()
  })

  it("navigates to product detail on click", () => {
    renderProductCard()

    const card = screen.getByRole("button")
    fireEvent.click(card)

    expect(mockNavigate).toHaveBeenCalledWith("/product/1")
  })

  it("navigates to product detail on Enter key press", () => {
    renderProductCard()

    const card = screen.getByRole("button")
    fireEvent.keyDown(card, { key: "Enter" })

    expect(mockNavigate).toHaveBeenCalledWith("/product/1")
  })

  it("navigates to product detail on Space key press", () => {
    renderProductCard()

    const card = screen.getByRole("button")
    fireEvent.keyDown(card, { key: " " })

    expect(mockNavigate).toHaveBeenCalledWith("/product/1")
  })

  it("does not navigate on other key press", () => {
    renderProductCard()

    const card = screen.getByRole("button")
    fireEvent.keyDown(card, { key: "Tab" })

    expect(mockNavigate).not.toHaveBeenCalled()
  })

  it("formats price correctly", () => {
    const expensiveProduct = { ...mockProduct, price: 1234.56 }
    renderProductCard(expensiveProduct)

    expect(screen.getByText("¥1,234.56")).toBeInTheDocument()
  })

  it("renders image with correct alt text", () => {
    renderProductCard()

    const image = screen.getByAltText("测试产品")
    expect(image).toBeInTheDocument()
  })
})
