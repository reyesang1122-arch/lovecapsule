#!/usr/bin/env bash
# LoveCapsule 一键服务器安装脚本
# 用法：把项目放到 VPS 后，先按 DEPLOY.md 第2步建好 .env.local，再运行：
#   bash setup-vps.sh
set -e
cd "$(dirname "$0")"

if [ ! -f .env.local ]; then
  echo "❌ 缺少 .env.local —— 请先按 DEPLOY.md 第2步创建（含 Supabase keys）再重跑本脚本。" >&2
  exit 1
fi

echo "==> 安装依赖 (npm ci)"
if [ -f package-lock.json ]; then npm ci; else npm install; fi

echo "==> 生产构建 (npm run build)"
npm run build

echo "==> 配置 PM2 常驻"
npm i -g pm2 >/dev/null 2>&1 || true
pm2 delete lovecapsule >/dev/null 2>&1 || true
pm2 start npm --name lovecapsule -- run start
pm2 save
pm2 startup || true

echo ""
echo "✅ LoveCapsule 已启动，监听 http://127.0.0.1:3000"
echo "   下一步：配 Nginx 反代 + HTTPS（DEPLOY.md 第6步），并把 DNS 的 lovecapsule A 记录指向本机 IP。"
