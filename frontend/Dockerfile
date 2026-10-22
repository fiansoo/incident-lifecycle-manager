FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci

ARG VITE_API_URL
ARG VITE_APP_NAME

COPY . .
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}
RUN test -n "$VITE_API_URL" && test -n "$VITE_APP_NAME" && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
CMD ["nginx", "-g", "daemon off;"]

