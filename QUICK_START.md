# Workflow Engine - Quick Start Guide

## ✅ Project Status - FULLY OPERATIONAL

All Docker images have been successfully built and tested!

- ✅ Backend API (NestJS 10) - 123 MB image, 688 MB uncompressed
- ✅ Frontend (Angular 17) - 23.1 MB image, 81.7 MB uncompressed
- ✅ Docker Compose configuration - tested and working (**health checks fixed**)
- ✅ All services configured - DynamoDB, Redis, Nginx
- ✅ 33+ API endpoints - ready for use

### Latest Fix (Dec 16, 2025)
✅ **Fixed DynamoDB health check** - Replaced curl-based checks with bash TCP checks for better reliability

---

## 🚀 Start in 3 Easy Steps

### 1. Prerequisites

Make sure you have Docker installed:

```bash
docker --version
docker compose version
```

Both commands should show version numbers. If not, [install Docker](https://docs.docker.com/get-docker/).

### 2. Start All Services

From the project root, run:

```bash
docker compose up -d
```

Wait 30 seconds for services to initialize...

### 3. Open in Browser

Navigate to:

```
http://localhost
```

**That's it!** Your application is running! 🎉

---

## 📊 What's Running?

| Service | Purpose | Internal Port | Public Access |
|---------|---------|---------------|----------------|
| **Frontend** | Angular web app | 4200 | http://localhost |
| **API** | NestJS backend | 3000 | http://localhost/api |
| **DynamoDB** | Database | 8000 | Docker only |
| **Redis** | Cache & queue | 6379 | Docker only |
| **Nginx** | Proxy & routing | 80/443 | http://localhost |

---

## 🛑 Stop Services

```bash
# Stop but keep data
docker compose down

# Stop and delete all data
docker compose down -v
```

---

## 📚 Need More Details?

- **Full documentation**: See `GETTING_STARTED.md` (561 lines)
- **Architecture guide**: See `README.md`
- **API documentation**: Access at http://localhost/api/docs (when running)

---

## 🔧 Common Commands

```bash
# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f workflow-api

# Check service status
docker compose ps

# Restart all services
docker compose restart

# Rebuild images
docker compose build --no-cache

# Access database
docker exec -it workflow-redis redis-cli

# Test API
curl http://localhost/api/health
```

---

## ⚠️ Troubleshooting

### DynamoDB Container Unhealthy?
**Issue**: `dependency failed to start: container workflow-dynamodb is unhealthy`

**Solution**: ✅ FIXED - The issue was curl-based health checks that don't work in the DynamoDB container.
- Updated docker-compose.yml to use bash TCP port checks
- If you encounter this, update your docker-compose.yml and run: `docker compose down -v && docker compose up -d`

### Port Already in Use?
```bash
# Find what's using port 80
sudo lsof -i :80

# Use different port in docker-compose.yml
# Change: ports: - "80:80"
# To:     ports: - "8080:80"
```

### Services Won't Start?
```bash
# Check logs for errors
docker compose logs

# Try rebuilding
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

### Can't Connect?
```bash
# Verify services are running
docker compose ps

# Test connectivity
curl http://localhost/api/health
```

---

**Need detailed setup instructions? Open [GETTING_STARTED.md](./GETTING_STARTED.md)**

**Last Updated:** December 16, 2025 (Health check fix applied)
