# Keep Password Server

版本 **v0.1.0**。Keep Password 官网与云同步后台：Flask API + React 前端，Docker Compose + Caddy 部署。

## 本地开发（API）

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env   # 或 cp
flask --app wsgi run --debug --port 5000
```

## 本地开发（官网前端）

```bash
cd frontend
npm install
npm run dev
```

开发服务器：`http://127.0.0.1:5173`（`/api` 代理到 Flask `:5000`）。

生产构建输出到 `frontend/dist`，由 Caddy 提供静态文件。构建时会扫描 `frontend/public/changelog/*.md` 生成更新日志索引。

首次或空库可执行：

```bash
flask --app wsgi init-db
```

测试：

```bash
cd backend
python scripts/smoke_api.py
# 等价：PYTHONPATH=. python scripts/smoke_api.py
python -m unittest tests.test_mail
```

授予管理员：

```bash
set SET_ADMIN_EMAIL=you@example.com
flask --app wsgi set-admin
```

生产 Docker 入口会先 `python -m app.dbutil` 再以 `--preload` 启动 gunicorn，避免多 worker 竞态建表。在反向代理后请设置 `TRUST_PROXY=true`。

## 已实现 API（阶段 2）

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/verify-email` | 邮箱验证 |
| POST | `/api/auth/login` | 登录（失败限速 + 验证码） |
| POST | `/api/auth/forgot-password` / `reset-password` | 重置密码 |
| GET | `/api/me` | 个人中心 |
| POST | `/api/me/devices/:id/revoke` | 解绑设备 |
| POST | `/api/me/delete` | 注销账号 |
| POST | `/api/sync/device/bind` | 设备绑定。只需要网站账号密码和设备绑定验证码。`clientVersion` 低于 `MIN_SYNC_CLIENT_VERSION`（默认 1.0.1）返回 400 `upgradeRequired` |
| GET/PUT | `/api/sync/vault` | 下载/上传密文。`keyVersion` 不匹配返回 409；密钥代已建立后，不带 `keyVersion` 的旧客户端返回 426；`keyId` 与云端记录不同返回 409 `keyChanged` |
| GET/PUT | `/api/sync/wrapped-key` | 已停用。GET 恒返回空，PUT 返回 410。服务器不再保存任何密钥包 |
| POST | `/api/sync/pairing` | 新设备发起配对，只提交临时公钥的承诺（sha256） |
| GET | `/api/sync/pairing/pending` | 已绑定的其他设备查看待批准的配对请求 |
| GET | `/api/sync/pairing/:id` | 请求方或响应方查看状态；信封只返回给请求方 |
| POST | `/api/sync/pairing/:id/offer` `reveal` `approve` `reject` `complete` | 交换临时公钥、提交加密的密钥信封、拒绝/取消、完成后清空。服务器只中转，解不开 |
| PUT | `/api/sync/commit` | 原子提交。`establish` 首次建立，`rotate` 显式换钥，`vault` 只更新密文。旧客户端带上的 `wrappedKeyBase64` 一律忽略 |
| GET | `/api/admin/overview` | 管理看板数据 |

改网站密码、解绑设备、客户端换钥是三件不同的事。密码重置只作废设备会话，不作废数据密钥。个人中心可以查看设备并单独解绑，并在非本人操作时给出这三项指引；没有网站换钥接口，也不接收密钥文件。0.9.1 的数据合并和换钥只由桌面客户端通过 `PUT /api/sync/commit` 完成。发信只用服务器环境变量里的 SMTP，接口响应和日志不回显授权码。

服务器只存加密 blob 和数据密钥编号（`vault_key_id`，密钥 SHA-256 的前 12 位十六进制，与客户端 `.kpkey` 文件名中的编号相同，只用于提示和拦截用错密钥的上传），无法解密保险库内容。数据密钥只由用户自己保管。

### 从 0.1.x / 客户端 0.9.1 升级到 1.0.1

1. 先部署服务端 1.0.1，再发布客户端 1.0.1。旧服务端会拒绝不带 `.kpbind` 的绑定。
2. 已绑定的 0.9.1 设备可以继续同步；新绑定必须用 1.0.1 客户端。
3. 客户端 1.0.1 发布后，执行一次清理，删除旧的密钥包和 `.kpbind` 哈希：

   ```bash
   docker compose exec api flask --app wsgi purge-legacy-keys
   ```

   1.0.1 服务端已经不再读取这些数据，清理只是删掉留在磁盘上的历史副本。

## 更新日志

官网 `/changelog` 读取 `frontend/public/changelog/` 里的 Markdown，不调用 GitHub API。新增版本时加一个文件即可，步骤见 `docs/changelog.md`。完整客户端发布页：https://github.com/a2king/keep-password/releases

## 邮件验证码（SMTP）

源码和 `.env.example` **不包含**真实邮箱密码或授权码。未配置 `SMTP_HOST` 时，本地可开 `MAIL_DEV_CONSOLE=true`，验证码打印到控制台。

生产请在服务器的 `backend/.env` 填写第三方邮箱 SMTP（可替代旧的阿里云 DirectMail）。仓库沿用 `SMTP_PORT=587` + `SMTP_USE_TLS=true`（STARTTLS），**不会按端口自动切换**；163 实际可用的端口/TLS 组合必须在服务器上实测。

```
SMTP_HOST=smtp.163.com
SMTP_PORT=587
SMTP_USE_TLS=true
SMTP_USE_SSL=false
SMTP_USERNAME=your_account@163.com
SMTP_PASSWORD=          # 163 客户端授权码，不是登录密码，不要写入仓库
SMTP_FROM=your_account@163.com
MAIL_DEV_CONSOLE=false
```

若 587 不通，可改测 `SMTP_PORT=465`、`SMTP_USE_SSL=true`、`SMTP_USE_TLS=false`。只要设置了 `SMTP_HOST` 就会真实发信；失败返回 JSON 错误（HTTP 503），不会伪装成功。

不要把服务器 SSH 密码写进本仓库。

## 部署

仓库默认 Compose 里，域名写在 `deploy/domains.env`（由 `deploy/domains.env.example` 复制）。API 进程会读这一份；**默认** Caddy 容器走 `deploy/caddy-entrypoint.sh`，根据 `SITE_HOSTS` / `API_HOSTS` 生成 `/tmp/Caddyfile`。

当前约定：

- 官网：`www.keep-password.work`，裸域跳到 www
- 客户端：`https://api.keep-password.work`（不要加 `/api`，路径里已经有）
- 过渡期把旧主机追加到 `SITE_HOSTS` / `API_HOSTS`，两个域名同时可用
- 收尾时把 `REDIRECT_TO_CANONICAL=true`，旧官网跳到 `CANONICAL_HOST`。API 主机不跳转，旧客户端还能连

`backend/.env` 里的密钥、数据库和 SMTP 只放在服务器上。生产环境 `domains.env` 会把 `TRUST_PROXY` 和 `PUBLIC_BASE_URL` 盖掉。

同步到已有服务器（前端静态文件必须重新构建后再起 Caddy）：

```bash
git pull
cd frontend && npm ci && npm run build && cd ..
# 确认 backend/.env 已有 SMTP_*（不要把授权码提交到 git）
docker compose up -d --build
```

### 现网 Caddy 与仓库默认 Compose 的差异

现网生产 **绕过了** `caddy-entrypoint`：宿主机持久化的 `deploy/Caddyfile` 挂载到容器 `/etc/caddy/Caddyfile`。因此 **`API_HOSTS` 目前不是现网生效来源**，也不能假定容器里的 `/tmp/Caddyfile` 在用。这是与仓库 `docker-compose.yml` 默认路径的差别；不要把线上 Caddyfile 或含秘密的 override 复制进 git。

2026-11-15 P0 已由运维在该静态 Caddyfile 中为 `api.keep-password.work` 配置 `reverse_proxy api:8000`，**只重建了 Caddy**；API 容器、`api_data`（容器内 `/app/data`）和邮件配置未改。后续部署必须保留 API 站点块，并复验外网 `https://api.keep-password.work` 的 health 与证书。

现网库类型按运维报告为 SQLite，文件在 `/app/data` 数据卷。代码含 PostgreSQL 咨询锁分支，但未在生产 Postgres 上实测，不能当作已验收。设备绑定验证码限流不要用生产用户真发邮件做回归。

官网 Chrome / Edge 扩展按钮分别指向同源 `/api/chrome-store` 与 `/api/edge-store`（Caddy 已反代 `/api/*`），由应用 302 到 `CHROME_STORE_URL`、`EDGE_STORE_URL`。这两个值是非秘密的商店详情 URL，默认已写在后端配置；前端 JS/文档不含扩展 ID。

客户端默认地址在 `SyncDefaults.ProductionBaseUrls`，按同样的顺序排列。开发可用 `KEEP_PASSWORD_SYNC_URL` 或逗号分隔的 `KEEP_PASSWORD_SYNC_URLS` 覆盖。已经绑定过的设备仍用当时保存的地址。
