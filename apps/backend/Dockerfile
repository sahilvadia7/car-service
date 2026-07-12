FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY --from=builder /app/dist ./dist
# Copy migration SQL files so migration runs correctly if executed inside container
COPY --from=builder /app/src/db/migrations ./dist/db/migrations
EXPOSE 5050
CMD ["node", "dist/server.js"]
