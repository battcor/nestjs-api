# --- Stage 1: Build Stage ---
FROM node:18-alpine AS builder

# Set the working directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json and install dependencies
COPY package*.json ./
RUN npm ci

# Copy the rest of the application code
COPY . .

# Build the NestJS application (compiles TypeScript to JavaScript in 'dist')
RUN npm run build

# --- Stage 2: Production Stage ---
FROM node:18-alpine AS production

# Set the working directory
WORKDIR /usr/src/app

# Copy only production dependencies from the original package.json and install
COPY package*.json ./
RUN npm ci --omit=dev

# Copy the built application from the 'builder' stage
COPY --from=builder /usr/src/app/dist ./dist

# Set the environment variable for Node (optional, but good practice)
ENV NODE_ENV production

# Expose the application port
EXPOSE 3000

# Command to run the application
CMD [ "node", "dist/main.js" ]