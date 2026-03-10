# ── 构建阶段 ──────────────────────────────────────────────────────────────────
FROM docker.m.daocloud.io/library/node:20-alpine AS builder

WORKDIR /build

COPY package*.json ./
RUN npm ci --prefer-offline

COPY . .
RUN npm run build


# ── 运行阶段 ──────────────────────────────────────────────────────────────────
FROM docker.m.daocloud.io/library/nginx:1.27-alpine AS runtime

# 复制构建产物
COPY --from=builder /build/dist /usr/share/nginx/html

# 复制 nginx 配置
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
