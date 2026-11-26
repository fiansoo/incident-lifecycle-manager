FROM node:24-slim AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build
RUN npm prune --omit=dev

FROM node:24-slim
WORKDIR /app

RUN npm install --global npm@11.21.3 && npm cache clean --force
ENV NODE_ENV=production
COPY package*.json prisma.config.ts ./
COPY --from=builder /app/node_modules /app/node_modules
COPY --from=builder /app/dist /app/dist
COPY --from=builder /app/prisma /app/prisma
CMD ["npm", "run", "start:prod"]
