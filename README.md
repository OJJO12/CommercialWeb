# 电商独立站

一个现代化的电商独立站，使用 React + TypeScript + Node.js 构建，具备完整的产品展示、购物车和管理后台功能。

## ✨ 功能特性

- 🛍️ **产品展示** - 精美的产品列表和详情页面
- 🛒 **购物车功能** - 完整的购物车管理系统
- 📊 **管理后台** - 销售数据统计和订单管理
- 📱 **响应式设计** - 适配各种设备屏幕
- 🎨 **现代化 UI** - 使用 Tailwind CSS 构建的美观界面
- ⚡ **高性能** - Vite 构建工具，快速开发和构建
- 🔒 **类型安全** - 全面的 TypeScript 支持
- 🧪 **测试覆盖** - 完整的单元测试和集成测试

## 🚀 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn
- Docker (可选，用于容器化部署)

### 本地开发

1. **克隆项目**

```bash
git clone <repository-url>
cd commercial_web
```

2. **安装依赖**

```bash
# 安装前端依赖
cd frontend
npm install

# 安装后端依赖
cd ../backend
npm install
```

3. **启动开发服务器**

```bash
# 启动后端服务 (端口 3001)
cd backend
npm run dev

# 启动前端服务 (端口 5173)
cd ../frontend
npm run dev
```

4. **访问应用**

- 前端: <http://localhost:5173>
- 后端 API: <http://localhost:3001>
- 管理后台: <http://localhost:5173/admin>

### Docker 部署

#### 开发环境

```bash
docker-compose -f docker-compose.dev.yml up --build
```

#### 生产环境

```bash
docker-compose up --build -d
```

#### 使用部署脚本

```bash
# 开发环境部署
./scripts/deploy.sh development

# 生产环境部署
./scripts/deploy.sh production
```

## 🏗️ 技术栈

### 前端技术

- **React 18** - 用户界面库
- **TypeScript** - 类型安全的 JavaScript
- **Vite** - 现代化构建工具
- **Tailwind CSS** - 实用优先的 CSS 框架
- **React Router** - 客户端路由
- **Zustand** - 轻量级状态管理
- **Lucide React** - 现代化图标库
- **Vitest** - 快速的单元测试框架

### 后端技术

- **Node.js** - JavaScript 运行时
- **Express** - Web 应用框架
- **TypeScript** - 类型安全
- **CORS** - 跨域资源共享
- **Helmet** - 安全中间件
- **Jest** - 测试框架

### 开发工具

- **ESLint** - 代码质量检查
- **Prettier** - 代码格式化
- **Docker** - 容器化部署
- **GitHub Actions** - CI/CD (可配置)

## 📁 项目结构

```text
commercial_web/
├── frontend/                 # React 前端应用
│   ├── src/
│   │   ├── components/       # 可复用组件
│   │   │   ├── ErrorBoundary.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── ProductCard.tsx
│   │   │   ├── Toast.tsx
│   │   │   └── ...
│   │   ├── pages/           # 页面组件
│   │   │   ├── ProductList.tsx
│   │   │   ├── ProductDetail.tsx
│   │   │   ├── Cart.tsx
│   │   │   ├── AdminDashboard.tsx
│   │   │   └── NotFound.tsx
│   │   ├── hooks/           # 自定义 Hooks
│   │   │   ├── useToast.ts
│   │   │   ├── useErrorHandler.ts
│   │   │   └── useNetworkStatus.ts
│   │   ├── store/           # 状态管理
│   │   │   └── cartStore.ts
│   │   ├── services/        # API 服务
│   │   │   └── api.ts
│   │   ├── types/           # TypeScript 类型
│   │   │   └── index.ts
│   │   └── __tests__/       # 测试文件
│   ├── public/              # 静态资源
│   ├── Dockerfile           # 生产环境容器配置
│   ├── Dockerfile.dev       # 开发环境容器配置
│   └── nginx.conf           # Nginx 配置
├── backend/                 # Node.js 后端 API
│   ├── src/
│   │   ├── routes/          # API 路由
│   │   │   ├── products.ts
│   │   │   ├── cart.ts
│   │   │   └── admin.ts
│   │   ├── middleware/      # 中间件
│   │   │   └── errorHandler.ts
│   │   ├── utils/           # 工具函数
│   │   │   ├── dataLoader.ts
│   │   │   └── validation.ts
│   │   ├── data/            # 示例数据
│   │   │   ├── products.json
│   │   │   └── orders.json
│   │   ├── types/           # TypeScript 类型
│   │   │   └── index.ts
│   │   └── __tests__/       # 测试文件
│   ├── Dockerfile           # 生产环境容器配置
│   └── Dockerfile.dev       # 开发环境容器配置
├── scripts/                 # 部署和工具脚本
│   ├── deploy.sh           # 部署脚本
│   └── health-check.sh     # 健康检查脚本
├── docker-compose.yml       # 生产环境容器编排
├── docker-compose.dev.yml   # 开发环境容器编排
└── README.md
```

## 🔌 API 端点

### 产品相关

- `GET /api/products` - 获取所有产品
- `GET /api/products/:id` - 获取单个产品详情

### 购物车相关

- `POST /api/cart/add` - 添加商品到购物车
- `GET /api/cart` - 获取购物车内容
- `PUT /api/cart/update` - 更新购物车商品数量
- `DELETE /api/cart/remove/:productId` - 从购物车移除商品
- `DELETE /api/cart/clear` - 清空购物车

### 管理后台相关

- `GET /api/admin/dashboard` - 获取仪表板数据
- `GET /api/admin/orders` - 获取订单列表
- `GET /api/admin/products` - 获取产品管理数据
- `PUT /api/admin/products/:id/stock` - 更新产品库存
- `GET /api/admin/analytics` - 获取分析数据

## 🧪 测试

### 运行测试

```bash
# 前端测试
cd frontend
npm run test              # 交互式测试
npm run test:run          # 单次运行
npm run test:coverage     # 覆盖率报告

# 后端测试
cd backend
npm test                  # 运行所有测试
npm run test:watch        # 监听模式
npm run test:coverage     # 覆盖率报告
```

### 测试覆盖

- ✅ 组件单元测试
- ✅ Hook 测试
- ✅ API 服务测试
- ✅ 端到端测试
- ✅ 错误处理测试

## 🚀 部署

### 生产环境部署

1. **环境变量配置**

```bash
# 复制环境变量模板
cp frontend/.env.example frontend/.env.production
cp backend/.env.example backend/.env

# 编辑环境变量
vim frontend/.env.production
vim backend/.env
```

2. **使用 Docker 部署**

```bash
# 构建和启动
docker-compose up --build -d

# 健康检查
./scripts/health-check.sh
```

3. **手动部署**

```bash
# 构建前端
cd frontend
npm run build:prod

# 构建后端
cd ../backend
npm run build:prod

# 启动生产服务器
npm run start:prod
```

### 性能优化

- ✅ 代码分割和懒加载
- ✅ 图片优化和懒加载
- ✅ Gzip 压缩
- ✅ 静态资源缓存
- ✅ Bundle 分析和优化

## 🔧 开发工具

### 代码质量

```bash
# 代码检查
npm run lint

# 代码格式化
npm run lint:fix

# 类型检查
npm run type-check
```

### 健康检查

```bash
# 检查所有服务状态
./scripts/health-check.sh
```

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

## 📝 更新日志

查看 [CHANGELOG.md](CHANGELOG.md) 了解版本更新详情。

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 🆘 支持

如果您遇到问题或有疑问，请：

1. 查看 [FAQ](docs/FAQ.md)
2. 搜索现有的 [Issues](../../issues)
3. 创建新的 Issue

## 🙏 致谢

感谢所有为这个项目做出贡献的开发者和开源社区。
