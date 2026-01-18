# 购物车系统 - GUET Web前端课程大作业


## 项目简介


基于 Vue 3 + Element Plus 开发的前后端分离购物车系统，实现了用户注册登录、商品浏览、购物车管理、订单生成等完整的电商核心功能。


## 技术栈


### 前端框架

- **Vue 3.5** - 采用 Composition API 和 `<script setup>` 语法

- **Vite 7.2** - 快速的构建工具


### UI 组件库

- **Element Plus 2.13** - 基于 Vue 3 的组件库


### 状态管理

- **Pinia 3.0** - Vue 3 官方推荐的状态管理库


### 路由管理

- **Vue Router 4.6** - 单页面应用路由


### HTTP 请求

- **Axios 1.13** - Promise 基础的 HTTP 客户端


## 功能特性


### 1. 用户系统

- ✅ 用户注册 - 新用户账号创建

- ✅ 用户登录 - 身份验证和会话管理

- ✅ 登录状态持久化 - 使用 localStorage 保存用户信息


### 2. 商品管理

- ✅ 商品列表展示 - 分页显示商品信息


### 3. 购物车功能

- ✅ 购物车列表查看 - 实时显示购物车内容

- ✅ 删除购物车商品 - 单个删除功能

- ✅ 购物车总额计算 - 自动计算选中商品总价


### 4. 订单系统

- ✅ 订单列表 - 查看所有历史订单


## 项目结构


```
shopping-cart/
├── public/                 # 静态资源
├── src/
│   ├── api/               # API 接口封装
│   ├── assets/            # 静态资源文件
│   ├── components/        # 公共组件
│   ├── router/            # 路由配置
│   │   └── index.js       # 路由定义
│   ├── stores/            # Pinia 状态管理
│   │   └── user.js        # 用户状态
│   ├── utils/             # 工具函数
│   │   └── axios.js       # Axios 实例配置
│   ├── views/             # 页面组件
│   │   ├── LoginView.vue  # 登录页
│   │   ├── RegisterView.vue  # 注册页
│   │   ├── ProductsView.vue  # 商品列表页
│   │   ├── CartView.vue   # 购物车页
│   │   └── OrdersView.vue # 订单列表页
│   ├── App.vue            # 根组件
│   ├── main.js            # 入口文件
│   └── style.css          # 全局样式
├── index.html             # HTML 模板
├── package.json           # 项目依赖
├── vite.config.js         # Vite 配置
└── README.md              # 项目说明

```


## 后端接口文档


### 基础配置

- **Base URL**: 通过 Vite 代理配置指向后端服务器

- **前端代理**: `/api` → 后端服务器


### 用户接口


#### 1. 用户登录

```
GET /api/user/login?name={username}&password={password}
```
**返回**: 用户信息 JSON 对象


#### 2. 用户注册

```
GET /api/user/register?name={username}&password={password}
```
**返回**: 注册结果


## 安装和运行


### 环境要求

- Node.js >= 16.0.0

- npm >= 8.0.0


### 安装依赖

```bash
npm install
```


### 开发环境运行

```bash
npm run dev
```
访问: http://localhost:5173


### 生产环境构建

```bash
npm run build
```


### 预览生产构建

```bash
npm run preview
```


## 核心技术实现


### 1. 响应式状态管理

使用 Pinia 管理全局状态，包括用户登录信息。


### 2. HTTP 请求配置

使用 Axios 实例配置统一的请求基础路径和超时时间。


### 3. 路由守卫

保护需要登录的页面，自动重定向到登录页。


### 4. 登录状态持久化

使用 localStorage 保存用户登录状态，页面刷新后自动恢复登录状态。


## 项目亮点


1. **组件化开发**: 采用 Vue 3 Composition API，代码逻辑清晰，易于维护

2. **状态持久化**: 用户信息本地存储，刷新页面不丢失

3. **用户体验**: Element Plus 提供美观的 UI 组件

4. **路由保护**: 完善的权限控制机制


## 开发说明


### 代理配置

在 `vite.config.js` 中配置了开发服务器代理，将 `/api` 请求转发到后端服务器。


### 状态管理

使用 Pinia 进行状态管理，支持 DevTools 调试。
