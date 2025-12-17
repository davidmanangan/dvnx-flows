# Deployment & Docker Compose Configuration

## Deployment Architecture

```mermaid
graph TB
    subgraph "Development Environment"
        DevDocker["Docker Compose<br/>(Local)"]

        subgraph "Services"
            DevApp["API Service<br/>(Port 3000)"]
            DevRedis["Redis<br/>(Port 6379)"]
            DevDDB["LocalStack DynamoDB<br/>(Port 8000)"]
            DevUI["Frontend<br/>(Port 3001)"]
        end

        subgraph "Volumes"
            DevVol1["DynamoDB Data"]
            DevVol2["Redis Persistence"]
            DevVol3["App Code"]
        end

        DevDocker --> DevApp
        DevDocker --> DevRedis
        DevDocker --> DevDDB
        DevDocker --> DevUI

        DevApp --> DevVol3
        DevRedis --> DevVol2
        DevDDB --> DevVol1
    end

    subgraph "Production Environment"
        ProdK8s["Kubernetes Cluster"]

        subgraph "K8s Services"
            ProdApp["API Pod<br/>Replicas: 3"]
            ProdRedis["Redis Cluster"]
            ProdDDB["DynamoDB Service<br/>(AWS Managed)"]
            ProdUI["Frontend CDN"]
        end

        ProdK8s --> ProdApp
        ProdK8s --> ProdRedis
        ProdK8s --> ProdDDB
        ProdK8s --> ProdUI
    end

    style DevDocker fill:#e3f2fd
    style ProdK8s fill:#e8f5e9
```

## Docker Compose Configuration Structure

```
docker-compose.yml
├── version: 3.8
├── services:
│   ├── api
│   ├── redis
│   ├── dynamodb
│   ├── frontend
│   └── nginx
├── volumes:
│   ├── dynamodb-data
│   ├── redis-data
│   └── logs
└── networks:
    └── app-network
```

## docker-compose.yml

```yaml
version: '3.8'

services:
  # NestJS API Application
  api:
    build:
      context: ./apps/api
      dockerfile: Dockerfile
    container_name: flows-api
    ports:
      - "3000:3000"
    environment:
      NODE_ENV: development
      PORT: 3000
      REDIS_HOST: redis
      REDIS_PORT: 6379
      DYNAMODB_ENDPOINT: http://dynamodb:8000
      DYNAMODB_REGION: us-east-1
      AWS_ACCESS_KEY_ID: test
      AWS_SECRET_ACCESS_KEY: test
      JWT_SECRET: ${JWT_SECRET:-dev-secret-key-change-in-production}
      JWT_EXPIRES_IN: 3600
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
      GOOGLE_CALLBACK_URL: http://localhost:3000/auth/google/callback
      OAUTH_ENCRYPTION_KEY: ${OAUTH_ENCRYPTION_KEY:-dev-encryption-key}
    depends_on:
      - redis
      - dynamodb
    volumes:
      - ./apps/api/src:/app/src
      - /app/node_modules
    networks:
      - app-network
    command: npm run start:dev
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis Cache & BullMQ Queue
  redis:
    image: redis:7-alpine
    container_name: flows-redis
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
      - ./config/redis.conf:/usr/local/etc/redis/redis.conf
    networks:
      - app-network
    command: redis-server /usr/local/etc/redis/redis.conf
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # DynamoDB Local (Development Only)
  dynamodb:
    image: localstack/localstack:latest
    container_name: flows-dynamodb
    ports:
      - "8000:4566"
    environment:
      SERVICES: dynamodb
      DEBUG: 1
      DOCKER_HOST: unix:///var/run/docker.sock
    volumes:
      - dynamodb-data:/tmp/localstack
      - ./config/dynamodb-init.sh:/docker-entrypoint-initaws.d/init-aws.sh
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "awslocal", "dynamodb", "list-tables"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Angular Frontend Application
  frontend:
    build:
      context: ./apps/frontend
      dockerfile: Dockerfile
      args:
        NG_BUILD_OPTIMIZATION: false
    container_name: flows-frontend
    ports:
      - "4200:4200"
    depends_on:
      - api
    volumes:
      - ./apps/frontend/src:/app/src
      - /app/node_modules
    networks:
      - app-network
    environment:
      API_URL: http://localhost:3000/api/v1
      WS_URL: ws://localhost:3000
    command: npm start

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: flows-nginx
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./config/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./certs:/etc/nginx/certs:ro
      - ./logs/nginx:/var/log/nginx
    depends_on:
      - api
      - frontend
    networks:
      - app-network
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost/health"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  redis-data:
    driver: local
  dynamodb-data:
    driver: local

networks:
  app-network:
    driver: bridge
```

## Dockerfile for NestJS API

```dockerfile
# Build Stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY apps/api/src ./src

# Build application
RUN npm run build

# Runtime Stage
FROM node:18-alpine

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init curl

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nestjs -u 1001

# Copy package files
COPY --from=builder /app/package*.json ./

# Install production dependencies only
RUN npm ci --only=production && \
    npm cache clean --force

# Copy built application
COPY --from=builder /app/dist ./dist

# Change ownership
RUN chown -R nestjs:nodejs /app

# Switch to non-root user
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=10s --timeout=5s --retries=3 \
  CMD curl -f http://localhost:3000/health || exit 1

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

# Start application
CMD ["node", "dist/main.js"]
```

## Environment Configuration

### .env.development

```env
# Application
NODE_ENV=development
PORT=3000
LOG_LEVEL=debug

# Database
DYNAMODB_ENDPOINT=http://dynamodb:8000
DYNAMODB_REGION=us-east-1
AWS_ACCESS_KEY_ID=test
AWS_SECRET_ACCESS_KEY=test

# Cache
REDIS_HOST=redis
REDIS_PORT=6379

# Authentication
JWT_SECRET=dev-secret-key-change-in-production
JWT_EXPIRES_IN=3600
REFRESH_TOKEN_EXPIRES_IN=604800

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
OAUTH_ENCRYPTION_KEY=dev-oauth-encryption-key

# Email Verification
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@localhost

# API
API_URL=http://localhost:3000
API_V1_PREFIX=/api/v1

# CORS
CORS_ORIGIN=http://localhost:3001

# BullMQ
BULL_QUEUE_NAME=workflows
BULL_PROCESS_CONCURRENCY=5
BULL_PROCESS_TIMEOUT=60000

# External APIs
API_RATE_LIMIT_WINDOW=900000
API_RATE_LIMIT_MAX_REQUESTS=100

# Feature Flags
ENABLE_ANALYTICS=true
ENABLE_WEBHOOKS=true
```

### .env.production

```env
# Application
NODE_ENV=production
PORT=3000
LOG_LEVEL=info

# Database
DYNAMODB_REGION=us-east-1
AWS_ACCESS_KEY_ID=${AWS_ACCESS_KEY_ID}
AWS_SECRET_ACCESS_KEY=${AWS_SECRET_ACCESS_KEY}

# Cache
REDIS_HOST=${REDIS_HOST}
REDIS_PORT=${REDIS_PORT}
REDIS_PASSWORD=${REDIS_PASSWORD}
REDIS_TLS=true

# Authentication
JWT_SECRET=${JWT_SECRET}
JWT_EXPIRES_IN=3600
REFRESH_TOKEN_EXPIRES_IN=604800

# Google OAuth
GOOGLE_CLIENT_ID=${GOOGLE_CLIENT_ID}
GOOGLE_CLIENT_SECRET=${GOOGLE_CLIENT_SECRET}
GOOGLE_CALLBACK_URL=${GOOGLE_CALLBACK_URL}
OAUTH_ENCRYPTION_KEY=${OAUTH_ENCRYPTION_KEY}

# Email Verification
EMAIL_PROVIDER=sendgrid
SENDGRID_API_KEY=${SENDGRID_API_KEY}
EMAIL_FROM=${EMAIL_FROM}

# API
API_URL=${API_URL}
API_V1_PREFIX=/api/v1

# CORS
CORS_ORIGIN=${CORS_ORIGIN}

# BullMQ
BULL_QUEUE_NAME=workflows
BULL_PROCESS_CONCURRENCY=20
BULL_PROCESS_TIMEOUT=120000

# Feature Flags
ENABLE_ANALYTICS=true
ENABLE_WEBHOOKS=true
```

## Database Initialization

### dynamodb-init.sh

```bash
#!/bin/bash

# Wait for LocalStack to be ready
sleep 5

# Create DynamoDB tables
awslocal dynamodb create-table \
  --table-name users \
  --attribute-definitions AttributeName=user_id,AttributeType=S \
  --key-schema AttributeName=user_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

awslocal dynamodb create-table \
  --table-name organizations \
  --attribute-definitions AttributeName=org_id,AttributeType=S \
  --key-schema AttributeName=org_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

awslocal dynamodb create-table \
  --table-name workflows \
  --attribute-definitions \
    AttributeName=workflow_id,AttributeType=S \
    AttributeName=org_id,AttributeType=S \
    AttributeName=created_at,AttributeType=N \
  --key-schema AttributeName=workflow_id,KeyType=HASH \
  --global-secondary-indexes \
    IndexName=org_id-created_at-index,Keys=[{AttributeName=org_id,KeyType=HASH},{AttributeName=created_at,KeyType=RANGE}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
  --billing-mode PROVISIONED \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1

awslocal dynamodb create-table \
  --table-name executions \
  --attribute-definitions \
    AttributeName=execution_id,AttributeType=S \
    AttributeName=workflow_id,AttributeType=S \
    AttributeName=started_at,AttributeType=N \
  --key-schema AttributeName=execution_id,KeyType=HASH \
  --global-secondary-indexes \
    IndexName=workflow_id-started_at-index,Keys=[{AttributeName=workflow_id,KeyType=HASH},{AttributeName=started_at,KeyType=RANGE}],Projection={ProjectionType=ALL},ProvisionedThroughput={ReadCapacityUnits=5,WriteCapacityUnits=5} \
  --billing-mode PROVISIONED \
  --provisioned-throughput ReadCapacityUnits=5,WriteCapacityUnits=5 \
  --region us-east-1

awslocal dynamodb create-table \
  --table-name execution_logs \
  --attribute-definitions \
    AttributeName=execution_id,AttributeType=S \
    AttributeName=step_number,AttributeType=N \
  --key-schema \
    AttributeName=execution_id,KeyType=HASH \
    AttributeName=step_number,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region us-east-1

echo "DynamoDB tables created successfully"
```

## Nginx Configuration

### nginx.conf

```nginx
upstream api {
    server api:3000;
}

upstream frontend {
    server frontend:3001;
}

server {
    listen 80;
    server_name _;

    client_max_body_size 10M;

    # API endpoints
    location /api/ {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # WebSocket support
    location /ws/ {
        proxy_pass http://api;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_read_timeout 86400;
    }

    # Health check
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }

    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Running the Application

### Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Remove volumes (clean slate)
docker-compose down -v
```

### Production Deployment Checklist

- [ ] Use secrets management (AWS Secrets Manager, HashiCorp Vault)
- [ ] Configure CloudWatch logging
- [ ] Set up CloudTrail for audit logging
- [ ] Enable DynamoDB encryption
- [ ] Configure RDS Multi-AZ if using RDS
- [ ] Set up auto-scaling policies
- [ ] Configure load balancer health checks
- [ ] Enable WAF (Web Application Firewall)
- [ ] Set up monitoring and alerting (CloudWatch, Datadog)
- [ ] Configure backup and disaster recovery
- [ ] Set up CDN (CloudFront) for static assets
- [ ] Enable SSL/TLS certificates

## Kubernetes Deployment (Optional Future)

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: flows-api
  labels:
    app: flows
spec:
  replicas: 3
  selector:
    matchLabels:
      app: flows
      component: api
  template:
    metadata:
      labels:
        app: flows
        component: api
    spec:
      containers:
      - name: api
        image: flows-api:latest
        ports:
        - containerPort: 3000
        env:
        - name: NODE_ENV
          value: production
        - name: REDIS_HOST
          value: flows-redis
        - name: DYNAMODB_REGION
          value: us-east-1
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
```
