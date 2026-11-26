FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci

ARG VITE_API_URL
ARG VITE_APP_NAME
ARG VITE_IMPORT_MAX_FILE_BYTES=1048576

COPY . .
ENV VITE_API_URL=${VITE_API_URL}
ENV VITE_APP_NAME=${VITE_APP_NAME}
ENV VITE_IMPORT_MAX_FILE_BYTES=${VITE_IMPORT_MAX_FILE_BYTES}
RUN test -n "$VITE_API_URL" && test -n "$VITE_APP_NAME" && npm run build

FROM nginx:1.30-alpine3.24
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
CMD ["nginx", "-g", "daemon off;"]

