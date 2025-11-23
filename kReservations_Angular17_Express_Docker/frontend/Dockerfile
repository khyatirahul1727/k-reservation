FROM node:18-alpine AS builder
WORKDIR /app
COPY package.json angular.json tsconfig.json tsconfig.app.json tsconfig.base.json ./
RUN npm install --legacy-peer-deps --no-audit --prefer-offline
COPY src ./src
RUN npm run build

FROM nginx:stable-alpine
COPY nginx.conf /etc/nginx/nginx.conf
COPY --from=builder /app/dist/kreservations /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
