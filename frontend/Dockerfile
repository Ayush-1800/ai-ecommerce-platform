# Build stage
FROM node:18-alpine AS build
WORKDIR /app

COPY package*.json ./
# Use npm install to avoid lockfile mismatch during image builds
RUN npm install --silent

COPY . .
RUN npm run build

# Production stage
FROM nginx:stable-alpine
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
