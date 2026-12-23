# HUT外卖管理端

湖南工业大学校园外卖平台的商家管理端，面向店铺运营人员，提供工作台、员工、分类、菜品、套餐、订单和数据统计等管理功能。

## 技术栈

- Vue 3 + TypeScript + Vite
- Vue Router + Pinia
- Element Plus
- Axios
- ECharts

## 运行前准备

先启动后端服务，并确认以下服务可用：

- 后端接口：`http://localhost:8080`
- MySQL 数据库
- Redis（菜品缓存与店铺营业状态依赖 Redis）

前端开发环境通过 Vite 代理将 `/api` 请求转发到 `http://localhost:8080/admin`，来单提醒通过 WebSocket 连接后端。

## 本地运行

```sh
npm install
npm run dev
```

浏览器打开终端输出的本地地址即可。样式更新后如页面仍显示旧效果，可使用 `Ctrl+Shift+R` 强制刷新。

## 构建

```sh
npm run build
```

构建产物输出到 `dist/`。

## 目录说明

- `src/api/`：员工、分类、菜品、套餐、订单、店铺与报表接口
- `src/views/`：登录、工作台、员工、分类、菜品、套餐、订单与统计页面
- `src/store/`：登录状态管理
- `src/utils/request.ts`：Axios 请求封装与统一响应处理
- `src/assets/`：校徽、登录背景、提示音等静态资源

接口约定见 `接口说明.md`。
