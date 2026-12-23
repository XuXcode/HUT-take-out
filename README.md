<h1 align="center">HUT 外卖</h1>

<p align="center">湖南工业大学校园点餐与店铺管理系统</p>

<p align="center">
  <img src="docs/icons/java.svg" width="34" height="34" alt="Java" title="Java">&nbsp;
  <img src="docs/icons/spring.svg" width="34" height="34" alt="Spring" title="Spring">&nbsp;
  <img src="docs/icons/mysql.svg" width="34" height="34" alt="MySQL" title="MySQL">&nbsp;
  <img src="docs/icons/redis.svg" width="34" height="34" alt="Redis" title="Redis">&nbsp;
  <img src="docs/icons/vuejs.svg" width="34" height="34" alt="Vue.js" title="Vue.js">&nbsp;
  <img src="docs/icons/typescript.svg" width="34" height="34" alt="TypeScript" title="TypeScript">&nbsp;
  <img src="docs/icons/vitejs.svg" width="34" height="34" alt="Vite" title="Vite">
</p>

<p align="center">
  <a href="#界面预览">界面预览</a> ·
  <a href="#订单流程">订单流程</a> ·
  <a href="#技术栈">技术栈</a> ·
  <a href="#本地运行">本地运行</a> ·
  <a href="#联调检查">联调检查</a>
</p>

师生在微信小程序里选餐、填写配送地址、提交订单，也可以从个人中心找到上次点过的菜，再来一单。店员在 Web 管理端维护菜单、接单和安排配送，营业结束后可以查看销量排行、订单完成率和营业额。

![管理端控制台，展示今日经营指标、订单状态、菜品与套餐概览](docs/screenshots/dashboard.png)

> 当前版本适合本地开发和演示。**支付采用模拟流程**，不会实际扣款。首次运行需要自行准备与后端匹配的 MySQL 表结构和初始数据，当前项目未附初始化 SQL。

## 界面预览

### 微信小程序

| 点餐首页 | 个人中心 |
| :---: | :---: |
| <img src="docs/screenshots/menu.png" width="300" alt="按分类浏览菜品、选择规格并查看购物车金额"> | <img src="docs/screenshots/profile.png" width="300" alt="管理地址、查看最近订单及再次下单"> |
| 浏览分类、选择规格、加入购物车 | 管理收货地址、查看历史订单、再来一单 |

### 商家管理端

在控制台切换营业状态，查看待接单和待派送的订单。进入数据统计页后，可以按时间段对比营业额、用户数和订单量，查看销量前十的商品。**Excel 导出固定覆盖截至昨天的最近 30 天**，与当前图表选中的时间段相互独立。

![经营统计，包括营业额趋势、用户增长、订单完成率与销量排行](docs/screenshots/reports.png)

<details>
<summary>展开查看员工登录、分类管理和菜品管理</summary>

#### 员工登录

使用已启用的员工账号登录。管理员可在员工管理页新增、修改或禁用账号。

![管理端登录页](docs/screenshots/login.png)

#### 分类管理

分别维护菜品和套餐分类，调整展示顺序及启用状态。

![按名称和类型筛选分类，查看排序与启用状态](docs/screenshots/categories.png)

#### 菜品管理

按菜名、分类和售卖状态筛选商品，维护图片、价格与口味。套餐管理可将多道菜组合销售。

![菜品列表与修改、停售、删除操作](docs/screenshots/dishes.png)

</details>

## 订单流程

```mermaid
sequenceDiagram
    participant U as 微信小程序
    participant S as Spring Boot 服务
    participant A as 商家管理端
    U->>S: 提交地址、购物车与备注
    S->>S: 校验配送范围，保存订单和明细
    S-->>U: 返回待付款订单
    U->>S: 发起模拟支付
    S-->>A: WebSocket 来单提醒
    A->>S: 接单 → 派送 → 完成
    U->>S: 查询订单详情
    S-->>U: 返回最新状态
```

- **配送范围**　服务端调用百度地图解析店铺和收货地址，按驾车路线计算距离。超过 5 公里时拒绝提交，首页展示的距离不参与校验。
- **支付与提醒**　[订单服务](backend/sky-server/src/main/java/com/sky/service/impl/OrderServiceImpl.java)直接调用 `paySuccess` 将订单更新为待接单。新订单和用户催单都会触发 WebSocket 通知。
- **订单处理**　店员可以按订单号、手机号、下单时间或状态筛选订单，执行接单、拒单、取消、派送和完成操作。定时任务每分钟检查超过 15 分钟仍未付款的订单。

## 技术栈

| 模块 | 主要技术 | 用途 |
| --- | --- | --- |
| [商家管理端](frontend/package.json) | Vue 3、TypeScript、Vite 5、Vue Router、Pinia、Axios | 页面路由、登录状态持久化、接口请求 |
| 界面与图表 | Element Plus、Less、ECharts 5 | 表单、分页表格、经营趋势和销量排行 |
| [微信小程序](mp-weixin/app.json) | uni-app 微信小程序构建产物、WXML、WXSS、JavaScript、uni-ui | 点餐、购物车、地址簿和订单查询 |
| [服务端](backend/pom.xml) | Java、Spring Boot 2.7.3、Spring MVC、Maven、Lombok | REST 接口、事务、定时任务 |
| 数据访问 | MySQL、MyBatis、Druid、PageHelper | 业务数据存储、连接池与分页查询 |
| 缓存与通知 | Redis、Spring Cache、WebSocket | 营业状态、菜品与套餐缓存、来单与催单提醒 |
| 接口与报表 | JWT、Knife4j、Apache POI | 区分员工与用户身份、接口调试、导出 Excel |
| 外部服务 | 微信登录、百度地图、阿里云 OSS | 获取用户身份、校验配送范围、上传商品图片 |

### 代码结构

```text
HUT-take-out/
├── backend/                 Maven 多模块工程
│   ├── sky-common/          常量、异常、配置属性和工具类
│   ├── sky-pojo/            实体、请求参数 DTO 和响应对象 VO
│   └── sky-server/          启动类、控制器、业务服务、Mapper 和报表模板
├── frontend/
│   ├── src/views/           管理端业务页面
│   └── vite.config.ts       本地开发服务器与接口代理
├── mp-weixin/
│   ├── app.json             页面注册和全局窗口配置
│   ├── pages/               点餐、结算、订单和个人中心等页面
│   ├── common/              公共运行时代码和请求配置
│   └── static/              校徽、背景和图标
└── docs/screenshots/        README 界面截图
```

## 本地运行

建议使用 JDK 11、Maven 3.8+、Node.js 20 和 npm。另需 MySQL、Redis 及微信开发者工具。以下命令均从项目根目录开始，各服务使用独立终端。

### 1. 准备数据库和服务配置

先启动 MySQL 和 Redis。将匹配当前版本的表结构、员工账号及菜单数据导入 MySQL，默认库名为 `sky_take_out`。仅创建空库无法登录。可对照 [Mapper 目录](backend/sky-server/src/main/resources/mapper) 核对表名和字段。

首次运行时，将 [application-dev.example.yml](backend/sky-server/src/main/resources/application-dev.example.yml) 复制为同目录下的 `application-dev.yml`，填写数据库密码、两把独立的 JWT 签名密钥和所需服务的凭据。已有本地配置时请保留原文件。

后端默认启用 `dev` 配置。检查 [application.yml](backend/sky-server/src/main/resources/application.yml) 和 本地的 `application-dev.yml`，使用本地环境变量或 IDE 运行配置覆盖敏感值。请勿将真实密钥、证书或数据库密码提交到版本库。

| 配置项 | 需要确认的内容 |
| --- | --- |
| `sky.datasource.password` | MySQL 密码。连接地址、库名和用户名在 `application.yml` 的 `spring.datasource.druid` 下设置，默认使用 localhost:3306、sky_take_out 和 root |
| `sky.redis` | Redis 主机、端口、密码及库编号，默认端口 6379、库编号 0 |
| `sky.jwt` | 分别设置管理端和用户端签名密钥、令牌有效期 |
| `sky.wechat` | 小程序登录所用的 AppID 和 AppSecret，需与开发者工具中的项目一致 |
| `sky.baidu` | 配置 `ak` 和 `shop-address`，确保可调用地理编码和驾车路线规划 |
| `sky.alioss` | 上传图片所需的 Endpoint、Bucket 和访问凭据 |

### 2. 启动后端

用 IDE 打开 [backend/pom.xml](backend/pom.xml)，运行 [SkyApplication](backend/sky-server/src/main/java/com/sky/SkyApplication.java)，或执行以下命令。

```sh
cd backend
mvn -pl sky-server -am clean package -DskipTests
java -jar sky-server/target/sky-server-1.0-SNAPSHOT.jar
```

启动后访问 [Knife4j 接口文档](http://localhost:8080/doc.html)。也可直接访问[店铺状态接口](http://localhost:8080/user/shop/status)，返回的 `data` 为 `1` 表示营业中，为 `0` 表示打烊。Redis 尚未记录营业状态时默认打烊。

### 3. 启动管理端

```sh
cd frontend
npm ci
npm run dev
```

打开 [管理端登录页](http://localhost:5173/login)，使用初始化数据中的员工账号登录。首次联调时，先在右上角将店铺设为营业中，确认至少有一个已启用的分类和一道在售菜品。

[Vite 开发代理](frontend/vite.config.ts) 将 `/api` 转发到 `http://localhost:8080/admin`。[来单提醒](frontend/src/views/layout/index.vue) 单独连接 `ws://localhost:8080/ws/{sid}`。后端地址变化时，两处都要检查。

### 4. 导入微信小程序

1. 在微信开发者工具中选择「导入项目」，目录指向 [mp-weixin](mp-weixin/)，选择与后端配置一致的 AppID。
2. 在 [common/vendor.js](mp-weixin/common/vendor.js) 中搜索 `var baseUrl`，默认值为 `http://localhost:8080`。接口路径已包含 `/user`，无需在基础地址后重复添加。
3. 编译并打开首页。真机调试时，手机上的 `localhost` 指向手机自身，需改用设备可访问的后端地址，并检查小程序请求域名配置。

当前目录是 uni-app 编译后的微信小程序工程。若从另行维护的 uni-app 源工程重新构建，请先同步接口地址和样式改动，以免覆盖当前文件。

## 联调检查

| 操作 | 预期结果 | 异常时优先检查 |
| --- | --- | --- |
| 管理端切换营业状态，刷新小程序首页 | 两端营业状态一致 | Redis 连接及 `SHOP_STATUS` 键 |
| 小程序登录并加购菜品 | 购物车数量和金额更新 | 微信 AppID、AppSecret 和用户请求头 `authentication` |
| 选择附近地址，提交并模拟支付 | 管理端出现待接单订单 | 百度地图地址解析、路线距离和 WebSocket 连接 |
| 管理端接单、派送、完成 | 小程序订单详情显示已完成 | 管理端请求头 `token`、订单号和当前状态 |
| 在个人中心点击「再来一单」 | 历史订单中的商品重新加入购物车 | 商品信息和购物车接口响应 |

更多开发命令见 [管理端说明](frontend/README.md)。
