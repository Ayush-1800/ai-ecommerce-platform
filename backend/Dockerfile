FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
# Use npm install to ensure dependencies are installed even if lockfile mismatches
RUN npm install --production --silent

# Copy source
COPY . .

ENV PORT=5001
EXPOSE 5001

CMD ["node", "src/server.js"]
