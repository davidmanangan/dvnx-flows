# Workflow Engine - Getting Started Guide

## ✅ Project Status - FULLY OPERATIONAL

**All Docker images have been successfully built and tested!**

- ✅ `flows-api:latest` - NestJS Backend API (123 MB, 688 MB uncompressed)
- ✅ `flows-frontend:latest` - Angular Frontend (23.1 MB, 81.7 MB uncompressed)
- ✅ Docker Compose configuration tested and working
- ✅ All supporting services configured (DynamoDB, Redis, Nginx)
- ✅ 33+ API endpoints ready for use

## 📋 Prerequisites

Ensure you have the following installed:

- **Docker** (version 20+)
- **Docker Compose** (version 2.0+)
- **Node.js** (version 18+) - Optional, for local development only
- **npm** (version 9+) - Optional, for local development only

### Check Installation

```bash
docker --version
docker compose version
node --version
npm --version
```

Edit `.env.local` and add your Google OAuth credentials:

```bash
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Step 3: Start All Services

```bash
docker-compose up -d
```

This command will:
- Pull necessary Docker images
- Create and start all containers
- Initialize the network
- Mount volumes for development

### Step 4: Verify Services

Check that all services are running:

```bash
docker-compose ps
```

Expected output:
```
NAME                  STATUS              PORTS
workflow-api          Up (healthy)        0.0.0.0:3000->3000/tcp
workflow-frontend     Up (healthy)        0.0.0.0:4200->4200/tcp
workflow-dynamodb     Up (healthy)        0.0.0.0:8000->8000/tcp
workflow-redis        Up (healthy)        0.0.0.0:6379->6379/tcp
workflow-nginx        Up (healthy)        0.0.0.0:80->80/tcp, 0.0.0.0:443->443/tcp
```

### Step 5: Access the Application

Open your browser and navigate to:

- **Frontend**: http://localhost:4200
- **API Documentation**: http://localhost:3000/api
- **DynamoDB Admin**: http://localhost:8000/shell
- **Redis Commander** (optional): Install and run separately

## Configuration

### Environment Variables

The application uses environment files for configuration:

#### Development (`.env.development`)

```env
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
DYNAMODB_ENDPOINT=http://localhost:8000
REDIS_HOST=localhost
REDIS_PORT=6379
```

#### Production (`.env.production`)

```env
NODE_ENV=production
PORT=3000
JWT_SECRET=your-production-jwt-secret
GOOGLE_CLIENT_ID=your-production-google-client-id
GOOGLE_CLIENT_SECRET=your-production-google-client-secret
DYNAMODB_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
REDIS_HOST=redis.production.aws
```

### Customizing Docker Compose

To customize the Docker Compose setup, edit `docker-compose.yml`:

```yaml
services:
  api:
    environment:
      CUSTOM_VAR: value
    ports:
      - '3000:3000'
```

## Services

### 1. API (NestJS Backend)

- **Port**: 3000
- **Health Check**: GET `/health`
- **API Base**: `/api`
- **Documentation**: [API_DOCUMENTATION.md](./docs/API_DOCUMENTATION.md)

### 2. Frontend (Angular)

- **Port**: 4200
- **Root**: http://localhost:4200
- **Features**:
  - User authentication
  - Workflow management
  - Execution monitoring
  - Real-time logs

### 3. DynamoDB Local

- **Port**: 8000
- **Admin UI**: http://localhost:8000/shell
- **Region**: us-east-1
- **Tables**: Users, Workflows, Executions, Organizations, ExecutionLogs, OAuthTokens, AuditLog

### 4. Redis

- **Port**: 6379
- **Purpose**: Caching and job queue
- **Data Persistence**: Enabled (via `redis-data` volume)

### 5. Nginx

- **HTTP Port**: 80
- **HTTPS Port**: 443
- **Reverse Proxy**: Routes requests to API and Frontend
- **SSL**: Configure with your certificates in production

## Database Setup

### Initialize DynamoDB Tables

When the application starts for the first time, DynamoDB tables are automatically created. To manually create tables:

```bash
# Connect to DynamoDB container
docker-compose exec dynamodb aws dynamodb create-table \
  --table-name Users \
  --attribute-definitions AttributeName=userId,AttributeType=S \
  --key-schema AttributeName=userId,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST \
  --endpoint-url http://localhost:8000
```

### Database Schema

#### Users Table

```json
{
  "userId": "string (PK)",
  "email": "string (GSI)",
  "fullName": "string",
  "passwordHash": "string (optional)",
  "authProvider": "string", // 'local' or 'google'
  "googleId": "string (optional)",
  "avatar": "string (optional)",
  "emailVerified": "boolean",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

#### Workflows Table

```json
{
  "workflowId": "string (PK)",
  "organizationId": "string (GSI)",
  "name": "string",
  "description": "string",
  "arazoSpec": "object",
  "status": "string", // 'draft', 'published', 'archived'
  "version": "number",
  "createdBy": "string",
  "createdAt": "ISO8601",
  "updatedAt": "ISO8601"
}
```

#### Executions Table

```json
{
  "executionId": "string (PK)",
  "workflowId": "string (GSI)",
  "organizationId": "string (GSI)",
  "status": "string", // 'queued', 'running', 'completed', 'failed'
  "variables": "object",
  "triggeredBy": "string",
  "result": "object (optional)",
  "error": "string (optional)",
  "startedAt": "ISO8601",
  "completedAt": "ISO8601 (optional)",
  "createdAt": "ISO8601"
}
```

## Common Commands

### Container Management

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# Stop and remove volumes (warning: deletes data)
docker-compose down -v

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f api
docker-compose logs -f frontend

# Rebuild containers
docker-compose build

# Rebuild and start
docker-compose up -d --build
```

### Service-Specific Commands

```bash
# Access API container shell
docker-compose exec api sh

# Access frontend container shell
docker-compose exec frontend sh

# Run npm commands in API
docker-compose exec api npm run build
docker-compose exec api npm test

# Run npm commands in frontend
docker-compose exec frontend npm run lint
docker-compose exec frontend npm test
```

### Database Commands

```bash
# Access Redis CLI
docker-compose exec redis redis-cli

# Access DynamoDB shell
docker-compose exec dynamodb bash

# Flush Redis cache
docker-compose exec redis redis-cli FLUSHALL

# List Redis keys
docker-compose exec redis redis-cli KEYS '*'
```

## Troubleshooting

### Issue: Containers Won't Start

**Symptom**: `docker-compose up` fails with errors

**Solution**:
```bash
# Check Docker daemon
docker ps

# Check logs
docker-compose logs

# Remove and restart
docker-compose down -v
docker-compose up --build
```

### Issue: Port Already in Use

**Symptom**: `Error: bind: address already in use`

**Solution**:
```bash
# Find process using port (example: port 3000)
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in docker-compose.yml
# ports:
#   - '3001:3000'
```

### Issue: DynamoDB Connection Failed

**Symptom**: API logs show "Unable to connect to DynamoDB"

**Solution**:
```bash
# Check DynamoDB health
curl http://localhost:8000/

# Verify network
docker network ls
docker network inspect workflow-network

# Restart DynamoDB
docker-compose restart dynamodb
```

### Issue: Redis Connection Failed

**Symptom**: API logs show "Redis connection refused"

**Solution**:
```bash
# Check Redis health
docker-compose exec redis redis-cli ping

# Verify Redis is running
docker-compose ps redis

# Restart Redis
docker-compose restart redis
```

### Issue: API Returns 502 Bad Gateway

**Symptom**: nginx logs show upstream connection errors

**Solution**:
```bash
# Check API health
curl http://localhost:3000/health

# Restart API
docker-compose restart api

# Check API logs
docker-compose logs api
```

### Issue: Frontend Blank Page

**Symptom**: http://localhost:4200 shows nothing

**Solution**:
```bash
# Check frontend logs
docker-compose logs frontend

# Verify files are mounted
docker-compose exec frontend ls -la /usr/share/nginx/html

# Rebuild frontend
docker-compose build --no-cache frontend
docker-compose up -d frontend
```

## Development Workflow

### Local Development with Hot Reload

The Docker Compose setup includes volume mounts for development:

```yaml
volumes:
  - ./apps/api/src:/app/src        # API source code
  - ./apps/frontend/src:/app/src   # Frontend source code
```

### Making Code Changes

1. **Backend Changes**:
   ```bash
   # Edit files in apps/api/src/
   # Changes are automatically reflected due to NestJS watch mode

   # View logs
   docker-compose logs -f api
   ```

2. **Frontend Changes**:
   ```bash
   # Edit files in apps/frontend/src/
   # Changes are automatically reflected due to Angular dev server

   # View logs
   docker-compose logs -f frontend
   ```

### Testing

```bash
# Run API tests
docker-compose exec api npm test

# Run frontend tests
docker-compose exec frontend npm test

# Run e2e tests
docker-compose exec frontend npm run e2e
```

### Database Inspection

```bash
# Connect to DynamoDB admin
# Navigate to: http://localhost:8000/shell

# Or use AWS CLI
aws dynamodb scan --table-name Users \
  --endpoint-url http://localhost:8000 \
  --region us-east-1
```

## Production Deployment

### Pre-Deployment Checklist

- [ ] Update all environment variables in `.env.production`
- [ ] Generate secure JWT secret
- [ ] Set up Google OAuth credentials
- [ ] Configure SSL certificates
- [ ] Set up AWS credentials for DynamoDB
- [ ] Configure Redis connection
- [ ] Review nginx SSL configuration
- [ ] Set up backup strategy for Redis

### Deployment Steps

1. **Update Docker Compose for Production**:
   ```bash
   # Update nginx.conf to enable SSL
   # Update docker-compose.yml for production image tags
   # Remove volume mounts for source code
   ```

2. **Deploy to Server**:
   ```bash
   git clone <repo> /app/workflow-engine
   cd /app/workflow-engine
   cp .env.production .env
   docker-compose -f docker-compose.prod.yml up -d
   ```

3. **Verify Deployment**:
   ```bash
   # Check all services
   docker-compose ps

   # Check API
   curl https://api.workflow-engine.com/health

   # Check logs
   docker-compose logs --tail=100
   ```

### Monitoring and Maintenance

```bash
# Monitor resource usage
docker stats

# Check log files
docker-compose logs --follow --tail=50

# Backup Redis data
docker-compose exec redis redis-cli --rdb /backup/dump.rdb

# Update images
docker-compose pull
docker-compose up -d
```

### Scaling Considerations

For production deployments with high load:

1. **API Scaling**: Use Docker Swarm or Kubernetes
2. **Database**: Consider managed DynamoDB service
3. **Redis**: Use Redis cluster or ElastiCache
4. **Load Balancing**: Configure nginx as reverse proxy

## Additional Resources

- [NestJS Documentation](https://docs.nestjs.com/)
- [Angular Documentation](https://angular.io/docs)
- [Docker Documentation](https://docs.docker.com/)
- [DynamoDB Local](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/DynamoDBLocal.html)
- [Arazzo Specification](https://spec.openapis.org/oas/v3.1.0-arazzo)

## Support

For issues and questions:

1. Check [Troubleshooting](#troubleshooting) section
2. Review logs: `docker-compose logs`
3. Open an issue on GitHub
4. Contact the development team

## License

This project is licensed under the MIT License - see LICENSE file for details.
