# RenderDock 服务器迁移：阿里云轻量 → 雨云（月付试用）

> 创建：2026-12-12。决策：先月付试雨云，试用通过后再考虑年付（续费同价 7 折，可叠新购券至 5.6 折）。
> 状态：待购机（用户下单后开工）

## 现状（迁出侧）

- 阿里云轻量新加坡 47.236.31.106：2C2G（实际 1.6G）、40G 盘用 11G、无 swap，负载 ~0
- 容器：`api-api-1`（Fastify + Playwright 渲染 API，宿主 80→容器 8787）、`n8n-n8n-1`（仅 127.0.0.1:5678）
- 443 端口跑 xray（用户自建代理节点，迁移期间**留在阿里云不动**）
- Cloudflare：`api.renderdock.dev` A 记录 → 47.236.31.106（proxied，SSL Flexible）；`tools.renderdock.dev` CNAME 不变
- 到期日：**2026-12-19 00:00:00**（12-12 用户提供阿里云控制台信息确认，剩 7 天）；迁移完成前别让旧机到期释放

## 影响面（Cloudflare DNS 实测 2026-12-12）

- 迁移**只改一条记录**：`api.renderdock.dev` A → 47.236.31.106（proxied）换成新箱 IP
- 不受影响（全部托管在 Cloudflare，与 VPS 无连接）：
  - `renderdock.dev`、`tools.renderdock.dev`：CNAME → renderdock.pages.dev（Pages 静态站）
  - `glyphguard.renderdock.dev`：AAAA `100::` 占位 = Pages 项目绑定；GlyphGuard 站点/落地页/RUM 统计全程不受影响
  - 邮箱 MX/TXT/DKIM：Cloudflare Email Routing
- 工具页前端直连 `api.renderdock.dev`，切 DNS 期间靠「新箱先起好再切」避免中断（见步骤 5）

## 购买指引（迁入侧）

- 平台：雨云 rainyun.com，注册需实名（支持支付宝/微信）
- 产品：**香港二区** 云服务器 2C2G（CMI 移动优化、三网直连），50Mbps / 100GB·月
  - 选二区原因：三网直连对 Cloudflare 回源和未来代理节点都合适；三区上行仅 5M 不适合渲染 API；流量不够再升五区（500M/1TB）
  - 期望价格：标准月付约 ¥35-38/月；**新用户首月 5 折**（填优惠码，如 `aabh`/`zeruns`）约 ¥19-21；也可先「1 元试用 1 天」验线路
  - 7 天无理由退款（每账号限 3 次），试用期无风险
- 试用期通过后：转年付（7 折 ¥255-319/年，可叠 8 折新购券）

## 时间表（旧机 12-19 到期，倒排）

- 12-12/13：购雨云月付（首月 5 折码）+ 给 Claude 新机 SSH
- 12-13/14：迁移 + 切 DNS（预计半天）
- 12-14~17：观察（waitlist / tool-render / n8n 隧道全验证）
- **12-16 兜底线**：若迁移不顺，阿里云续费 1 个月（¥50）保住数据与服务，不硬赶
- 12-18 前：确认无误后释放阿里云（xray 节点处置见待定事项）

## 迁移步骤（购机后执行）

1. **新箱初始化**：SSH 登录 → 配密钥登录（追加本机 `~/.ssh/id_ed25519.pub`）→ 装 Docker（`curl -fsSL https://get.docker.com | sh`）→ 建 4G swap（现机无 swap，顺手补上）
2. **搬代码**：旧机 `/opt/renderdock` 打包（排除 Docker 镜像）scp 到新箱同路径（用 scp 而非 git clone：服务器上的目录状态为准）
3. **搬数据**：`docker inspect` 看 api 与 n8n 的挂载卷/路径（SQLite：API 密钥与计量、n8n 库），连同 `infra/n8n/.env`（含加密密钥）一起拷
4. **搬 xray 代理**（用户已确认一起搬）：拷贝 xray 二进制、配置文件、TLS 证书、systemd 服务到新箱并设开机自启，确认 443 监听；**客户端节点地址 47.236.31.106 → 新箱 IP 由用户在自己客户端改**，改完验证可用后再停旧箱 xray
5. **起服务 + 切 DNS**：`docker compose up -d --build`（api 目录构建上下文是仓库根，注意 templates/ 打包）；确认 80/5678 监听与旧机一致 → 切 DNS 前先拷一次 SQLite → Cloudflare 把 `api.renderdock.dev` A 记录改为新箱 IP（保持 proxied + Flexible 不变）→ 等传播后停旧箱 api 容器、做**最终增量拷贝**（避免观察期报名/密钥写入分流丢失）→ 验证 waitlist、tool-render、n8n SSH 隧道
6. **观察期**：新旧并存几天；出问题 A 记录改回即回滚
7. **收尾**：试用满意 → 转年付；12-18 前释放阿里云（释放后旧节点地址失效，客户端必须已切新 IP）

## 待定事项

- [x] 阿里云到期日（2026-12-19，已确认）
- [x] xray 代理节点处置（12-12 已定：随迁移搬到雨云二区，客户端节点地址由用户自行改新 IP）
- [ ] 雨云购机后 root 密码/密钥（用户提供，或按指引配密钥）
- [ ] 试用期后是否转年付（7 折约 ¥255-319/年，续费同价）
