# 设计文档

## 概述

本设计文档描述了电商独立站 MVP 的技术架构和实现方案。系统采用前后端分离架构，前端使用 React 构建用户界面，后端使用 Node.js 提供 API 服务，数据存储使用本地 JSON 文件模拟数据库。

## 架构

### 整体架构

```mermaid
graph TB
    A[用户浏览器] --> B[React前端应用]
    B --> C[Node.js后端API]
    C --> D[JSON数据存储]
    E[管理员浏览器] --> F[管理后台界面]
    F --> C
    B --> G[Lorem Picsum API]
    B --> H[图标库 - Lucide React]
```

### 技术栈选择

**前端技术栈：**

- **React 18** - 现代化的用户界面框架
- **TypeScript** - 类型安全和更好的开发体验
- **Tailwind CSS** - 快速样式开发
- **Lucide React** - 现代化图标库
- **React Router** - 客户端路由
- **Zustand** - 轻量级状态管理

**后端技术栈：**

- **Node.js** - JavaScript 运行时
- **Express.js** - Web 应用框架
- **TypeScript** - 类型安全
- **CORS** - 跨域资源共享
- **JSON 文件** - 数据存储（模拟数据库）

**开发工具：**

- **Vite** - 快速构建工具
- **ESLint** - 代码质量检查
- **Prettier** - 代码格式化

## 组件和接口

### 前端组件架构

```mermaid
graph TD
    A[App] --> B[Header]
    A --> C[Router]
    C --> D[ProductList]
    C --> E[ProductDetail]
    C --> F[Cart]
    C --> G[AdminDashboard]

    D --> H[ProductCard]
    E --> I[AddToCartButton]
    F --> J[CartItem]
    G --> K[SalesChart]
    G --> L[OrderList]

    B --> M[SearchBox]
    B --> N[CartIcon]
```

### 核心组件设计

#### 1. ProductCard 组件

```typescript
interface ProductCardProps {
  product: Product
  onProductClick: (id: string) => void
}
```

#### 2. Cart 组件

```typescript
interface CartState {
  items: CartItem[]
  total: number
  addItem: (product: Product) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
}
```

#### 3. AdminDashboard 组件

```typescript
interface DashboardData {
  totalRevenue: number
  totalOrders: number
  topProducts: ProductSales[]
  recentOrders: Order[]
}
```

### API 接口设计

#### 产品相关接口

```typescript
// GET /api/products - 获取所有产品
interface ProductsResponse {
  products: Product[]
}

// GET /api/products/:id - 获取单个产品
interface ProductResponse {
  product: Product
}
```

#### 购物车相关接口

```typescript
// POST /api/cart/add - 添加到购物车
interface AddToCartRequest {
  productId: string
  quantity: number
}

// GET /api/cart - 获取购物车内容
interface CartResponse {
  items: CartItem[]
  total: number
}
```

#### 管理后台接口

```typescript
// GET /api/admin/dashboard - 获取仪表板数据
interface DashboardResponse {
  totalRevenue: number
  totalOrders: number
  topProducts: ProductSales[]
  salesTrend: SalesData[]
}

// GET /api/admin/orders - 获取订单列表
interface OrdersResponse {
  orders: Order[]
}
```

## 数据模型

### Product 模型

```typescript
interface Product {
  id: string
  name: string
  price: number
  description: string
  shortDescription: string
  imageUrl: string
  category: string
  inStock: boolean
  specifications: Record<string, string>
}
```

### CartItem 模型

```typescript
interface CartItem {
  productId: string
  product: Product
  quantity: number
  subtotal: number
}
```

### Order 模型

```typescript
interface Order {
  id: string
  items: CartItem[]
  total: number
  createdAt: string
  status: "pending" | "completed" | "cancelled"
}
```

### 示例产品数据

```typescript
const sampleProducts: Product[] = [
  {
    id: "1",
    name: "iPhone 15 Pro",
    price: 7999,
    description:
      "搭载A17 Pro芯片的专业级智能手机，配备钛金属机身和专业摄像系统",
    shortDescription: "专业级智能手机",
    imageUrl: "https://picsum.photos/400/400?random=1",
    category: "智能手机",
    inStock: true,
    specifications: {
      屏幕尺寸: "6.1英寸",
      存储容量: "128GB",
      摄像头: "48MP主摄",
      电池续航: "23小时视频播放",
    },
  },
  {
    id: "2",
    name: "MacBook Pro 14",
    price: 14999,
    description: "M3芯片驱动的专业笔记本电脑，适合创意工作者和开发者",
    shortDescription: "专业笔记本电脑",
    imageUrl: "https://picsum.photos/400/400?random=2",
    category: "笔记本电脑",
    inStock: true,
    specifications: {
      处理器: "Apple M3",
      内存: "16GB",
      存储: "512GB SSD",
      屏幕: "14.2英寸 Liquid Retina XDR",
    },
  },
  {
    id: "3",
    name: "AirPods Pro",
    price: 1899,
    description: "主动降噪无线耳机，提供沉浸式音频体验",
    shortDescription: "无线降噪耳机",
    imageUrl: "https://picsum.photos/400/400?random=3",
    category: "音频设备",
    inStock: true,
    specifications: {
      降噪: "主动降噪",
      续航: "6小时（开启降噪）",
      充电盒: "30小时总续航",
      连接: "Lightning充电",
    },
  },
]
```

## 错误处理

### 前端错误处理

1. **网络错误** - 显示友好的错误提示，提供重试选项
2. **产品不存在** - 重定向到 404 页面或产品列表
3. **购物车操作失败** - 显示错误消息，保持当前状态
4. **图片加载失败** - 显示默认占位图片

### 后端错误处理

1. **404 错误** - 返回标准的 404 响应
2. **500 错误** - 记录错误日志，返回通用错误消息
3. **数据验证错误** - 返回具体的验证错误信息
4. **文件读写错误** - 优雅降级，使用默认数据

### 错误响应格式

```typescript
interface ErrorResponse {
  error: {
    code: string
    message: string
    details?: any
  }
}
```

## 测试策略

### 前端测试

1. **单元测试** - 使用 Jest 和 React Testing Library 测试组件
2. **集成测试** - 测试组件间的交互和状态管理
3. **端到端测试** - 使用 Playwright 测试完整用户流程

### 后端测试

1. **API 测试** - 使用 Jest 测试所有 API 端点
2. **数据模型测试** - 验证数据结构和验证逻辑
3. **错误处理测试** - 确保错误情况得到正确处理

### 测试覆盖目标

- 单元测试覆盖率 > 80%
- 关键用户流程 100%覆盖
- API 端点 100%覆盖

## 性能优化

### 前端优化

1. **代码分割** - 使用 React.lazy 进行路由级别的代码分割
2. **图片优化** - 使用适当尺寸的 Lorem Picsum 图片
3. **状态管理** - 使用 Zustand 进行高效的状态管理
4. **缓存策略** - 缓存产品数据和购物车状态

### 后端优化

1. **响应缓存** - 缓存产品列表和静态数据
2. **数据压缩** - 启用 gzip 压缩
3. **请求限制** - 实现基本的请求频率限制

## 部署架构

### 开发环境

- 前端：Vite 开发服务器 (http://localhost:5173)
- 后端：Express 服务器 (http://localhost:3001)
- 数据：本地 JSON 文件

### 生产环境建议

- 前端：静态文件托管（Vercel/Netlify）
- 后端：Node.js 服务器（Railway/Render）
- 数据：升级到真实数据库（MongoDB/PostgreSQL）

## 安全考虑

### 基本安全措施

1. **CORS 配置** - 限制跨域访问
2. **输入验证** - 验证所有用户输入
3. **管理员认证** - 简单的密码保护管理后台
4. **XSS 防护** - 使用 React 的内置 XSS 防护

### 数据安全

1. **敏感信息** - 不在前端存储敏感数据
2. **会话管理** - 使用安全的会话管理
3. **数据验证** - 前后端双重数据验证
