import express from "express"
import cors from "cors"
import helmet from "helmet"
import productRoutes from "./routes/products"
import cartRoutes from "./routes/cart"
import adminRoutes from "./routes/admin"
import { errorHandler } from "./middleware/errorHandler"

const app = express()
const PORT = process.env.PORT || 3001

// 中间件
app.use(helmet())
app.use(
  cors({
    origin:
      process.env.NODE_ENV === "production" ? false : "http://localhost:5173",
    credentials: true,
  })
)
app.use(express.json())

// 路由
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "Server is running" })
})

app.use("/api/products", productRoutes)
app.use("/api/cart", cartRoutes)
app.use("/api/admin", adminRoutes)

// 错误处理中间件
app.use(errorHandler)

// 404 处理
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    error: "Route not found",
  })
})

// 启动服务器
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`)
})

export default app
