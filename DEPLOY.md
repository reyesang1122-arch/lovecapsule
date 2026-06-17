# LoveCapsule 部署手册（VPS）

把 LoveCapsule 部署到你的 VPS，域名：**lovecapsule.smartflowaimalaysia.com**

> 必须以 **Node 服务模式**运行（`next start`），不能用纯静态导出 —— 因为后台 `/api/metrics` 需要服务器。

---

## 0. 前置条件
- 一台 Linux VPS（以下命令以 **Ubuntu** 为例）
- 已安装 **Node.js ≥ 18**（推荐 20）、**npm**
- 域名 DNS 可解析（见第 5 步）

检查 Node：
```bash
node -v   # 应 >= 18
```
没装就装（用 nvm）：
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.7/install.sh | bash
. ~/.nvm/nvm.sh && nvm install 20
```

---

## 1. 上传代码
把整个项目传到服务器，例如 `/var/www/lovecapsule`（**不要**上传 `node_modules`、`.next`、`.env.local`）。

任选一种：
```bash
# A) git（推荐）：先 push 到你的私有仓库，再在服务器
git clone <你的仓库地址> /var/www/lovecapsule

# B) scp 直传（在你电脑上执行）
scp -r ./lovecapsule  user@你的VPS_IP:/var/www/lovecapsule
```

---

## 2. 创建 `.env.local`（关键：放在服务器上，别提交进 git）
在 `/var/www/lovecapsule` 下新建 `.env.local`：
```bash
cd /var/www/lovecapsule
nano .env.local
```
粘贴（**SUPABASE_SERVICE_ROLE_KEY 是机密**，只留在服务器）：
```
NEXT_PUBLIC_SITE_URL=https://lovecapsule.smartflowaimalaysia.com
NEXT_PUBLIC_XINYU_URL=https://love.smartflowaimalaysia.com

NEXT_PUBLIC_SUPABASE_URL=https://nbostqkgulskntvmkrgs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<你的 anon key>

SUPABASE_SERVICE_ROLE_KEY=<你的 service_role key>
DASHBOARD_PASSWORD=angkoken06
```
> ⚠️ `NEXT_PUBLIC_*` 会在 **build 时**打包进前端，所以 **必须先建好 `.env.local` 再 build**。

---

## 3. 安装依赖 + 构建
```bash
cd /var/www/lovecapsule
npm ci          # 按 lockfile 干净安装（没有 lockfile 就用 npm install）
npm run build   # 生产构建
```
构建成功会看到 `/`、`/dashboard`、`/api/metrics` 路由列表。

---

## 4. 用 PM2 常驻运行
```bash
npm i -g pm2
cd /var/www/lovecapsule
pm2 start npm --name lovecapsule -- run start   # 默认监听 3000 端口
pm2 save
pm2 startup     # 跟着提示执行它输出的那行命令，实现开机自启
```
常用：
```bash
pm2 logs lovecapsule     # 看日志
pm2 restart lovecapsule  # 重启
pm2 status               # 状态
```

---

## 5. DNS 解析
到你管理 `smartflowaimalaysia.com` 的 DNS 后台，加一条记录：
```
类型: A
主机/名称: lovecapsule
值: <你的 VPS 公网 IP>
```
解析生效后，`lovecapsule.smartflowaimalaysia.com` 就指向你的服务器。

---

## 6. Nginx 反向代理 + HTTPS
> 分享到 IG Story **必须 HTTPS**，所以这步不能省。

安装：
```bash
sudo apt update && sudo apt install -y nginx
```
新建站点配置：
```bash
sudo nano /etc/nginx/sites-available/lovecapsule
```
粘贴：
```nginx
server {
    listen 80;
    server_name lovecapsule.smartflowaimalaysia.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```
启用 + 重载：
```bash
sudo ln -s /etc/nginx/sites-available/lovecapsule /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```
上 HTTPS（Let's Encrypt，免费、自动续期）：
```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d lovecapsule.smartflowaimalaysia.com
```
按提示走完，certbot 会自动把 80 跳转到 443。

---

## 7. 验证上线
- 打开 `https://lovecapsule.smartflowaimalaysia.com` → 能抽卡 ✅
- 打开 `https://lovecapsule.smartflowaimalaysia.com/dashboard`，密码 `angkoken06` → 看到真实数据 ✅
- **手机**打开站点 → 抽卡 → 分享 → 出现系统分享面板 → 选 Instagram → 限时动态 ✅

---

## 8. 之后更新代码怎么办
```bash
cd /var/www/lovecapsule
git pull                 # 或重新上传
npm ci
npm run build
pm2 restart lovecapsule
```

---

## 9. 安全提醒
- `SUPABASE_SERVICE_ROLE_KEY` 权限很大，只放服务器 `.env.local`，**绝不**提交 git、绝不放进 `NEXT_PUBLIC_*`。
- 该 key 曾在聊天中出现过，建议到 Supabase 后台 **rotate（重置）** 一次，然后更新服务器 `.env.local` 里这行并 `pm2 restart lovecapsule`。
- 想改后台密码：改 `.env.local` 的 `DASHBOARD_PASSWORD` 后 `pm2 restart lovecapsule`。

---

## 常见问题
- **后台显示「服务器未配置 Supabase」**：`.env.local` 里 `NEXT_PUBLIC_SUPABASE_URL` 或 `SUPABASE_SERVICE_ROLE_KEY` 没配好，补上后 `pm2 restart`。
- **分享在电脑上只下载图片**：正常。IG 限时动态是手机功能，电脑没有该目标。
- **改了 `.env.local` 不生效**：`NEXT_PUBLIC_*` 改动要**重新 `npm run build`** 才会进前端；server 变量改完 `pm2 restart` 即可。
