# GeoControl Backend Dockerfile
FROM node:18-alpine

# Set up a working directory
WORKDIR /usr/src/app

# Copy the package file
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy the source code and all necessary files
COPY src ./src
COPY scripts ./scripts
COPY doc ./doc
COPY tsconfig.json ./
COPY jest.config.ts ./

# Create a logs directory (if required by the app)
RUN mkdir -p logs

# Expose the port
EXPOSE 5000

# Startup command: Run the create-root script first, and then start the server
CMD ["sh", "-c", "npm run create-root && npm start"]
