# Stage 1: Build the React frontend
FROM node:20-alpine AS frontend-builder

WORKDIR /app/frontend

COPY frontend/package.json ./
RUN npm install -g pnpm
RUN pnpm install

COPY frontend .

RUN pnpm run build

# Stage 2: Setup the Node.js backend and serve the frontend
FROM node:20-alpine AS production

WORKDIR /app

# Copy backend package.json and install dependencies
COPY backend/package.json ./backend/
RUN npm install -g pnpm
RUN cd backend && pnpm install --prod

# Copy backend source code
COPY backend ./backend

# Copy built frontend assets
# The frontend build output (dist) needs to be copied into the backend's public directory
RUN mkdir -p ./backend/public
COPY --from=frontend-builder /app/frontend/dist ./backend/public

# Copy the data directory into the backend's directory
COPY data ./backend/data

# Expose the port the backend server runs on (user requested 4444)
EXPOSE 4444

# Set environment variable for the backend port
ENV PORT=4444

# Start the backend server
CMD ["node", "backend/server.js"]