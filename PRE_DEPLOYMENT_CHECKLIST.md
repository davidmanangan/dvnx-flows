# Pre-Deployment Customization Checklist

Use this checklist to prepare your application for production deployment.

## Security Configuration

- [ ] **JWT Secret**
  - [ ] Generate a secure random JWT secret
  - [ ] Update `.env.production`: `JWT_SECRET=<secure-random-string>`
  - [ ] Never commit JWT secret to git
  - Example: `openssl rand -base64 32`

- [ ] **Encryption Key**
  - [ ] Generate encryption key for OAuth tokens
  - [ ] Update `.env.production`: `ENCRYPTION_KEY=<secure-random-string>`
  - [ ] Use same key across all instances
  - Example: `openssl rand -base64 32`

- [ ] **Google OAuth**
  - [ ] Create Google Cloud Project
  - [ ] Generate OAuth 2.0 credentials
  - [ ] Update `GOOGLE_CLIENT_ID` in `.env.production`
  - [ ] Update `GOOGLE_CLIENT_SECRET` in `.env.production`
  - [ ] Set OAuth redirect URI: `https://yourdomain.com/api/auth/google/callback`

## Database Configuration

- [ ] **DynamoDB**
  - [ ] Set `DYNAMODB_REGION` (e.g., `us-east-1`)
  - [ ] Remove `DYNAMODB_ENDPOINT` for AWS DynamoDB
  - [ ] Configure AWS credentials:
    - [ ] `AWS_ACCESS_KEY_ID=<your-access-key>`
    - [ ] `AWS_SECRET_ACCESS_KEY=<your-secret-key>`
  - [ ] Create DynamoDB tables (or use API to auto-create):
    - [ ] Users table with userId as primary key
    - [ ] Organizations table with organizationId as primary key
    - [ ] Workflows table with workflowId as primary key
    - [ ] Executions table with executionId as primary key
    - [ ] ExecutionLogs table with logId as primary key
    - [ ] OAuthTokens table with tokenId as primary key
    - [ ] AuditLog table with auditId as primary key

- [ ] **Redis**
  - [ ] Set up Redis instance (AWS ElastiCache or self-managed)
  - [ ] Update `REDIS_HOST` in `.env.production`
  - [ ] Update `REDIS_PORT` if not 6379
  - [ ] Configure Redis authentication if required
  - [ ] Enable Redis persistence (AOF or RDB)
  - [ ] Set up Redis monitoring/alerts

## Domain & SSL Configuration

- [ ] **Domain Setup**
  - [ ] Register domain name
  - [ ] Point DNS to your server/load balancer
  - [ ] Configure A records
  - [ ] Configure CNAME records if needed
  - [ ] Update `API_URL` in environment if using custom domain

- [ ] **SSL Certificates**
  - [ ] Obtain SSL certificate (Let's Encrypt recommended)
  - [ ] Place certificate files in `./ssl/` directory:
    - [ ] `./ssl/cert.pem` - Certificate file
    - [ ] `./ssl/key.pem` - Private key file
  - [ ] Update nginx.conf to enable HTTPS
  - [ ] Set up certificate auto-renewal

- [ ] **CORS Configuration**
  - [ ] Update `CORS_ORIGIN` to your production domain
  - [ ] Verify API and frontend same domain (or configure properly)
  - Example: `CORS_ORIGIN=https://workflow-engine.com`

## Application Configuration

- [ ] **Frontend Environment**
  - [ ] Update `API_URL` in `apps/frontend/src/environments/environment.prod.ts`
  - [ ] Set to production API URL: `https://api.yourdomain.com/api` or `/api`
  - [ ] Verify analytics ID if using Google Analytics
  - [ ] Configure error reporting URL if applicable

- [ ] **Backend Environment**
  - [ ] Set `NODE_ENV=production`
  - [ ] Set `PORT=3000`
  - [ ] Verify all microservice endpoints
  - [ ] Configure logging level
  - [ ] Set appropriate timeouts

- [ ] **Docker Configuration**
  - [ ] Review `docker-compose.yml` for production
  - [ ] Remove development dependencies from build
  - [ ] Set appropriate resource limits:
    - [ ] API: memory limits
    - [ ] Frontend: memory limits
    - [ ] Redis: memory limits
  - [ ] Configure logging drivers (e.g., CloudWatch, ELK)

## Monitoring & Logging

- [ ] **Application Monitoring**
  - [ ] Set up health check monitoring
  - [ ] Configure alerts for failed services
  - [ ] Monitor API response times
  - [ ] Track error rates
  - [ ] Monitor database performance

- [ ] **Log Management**
  - [ ] Configure centralized logging (ELK, CloudWatch, etc.)
  - [ ] Set up log retention policies
  - [ ] Configure log levels appropriately
  - [ ] Set up alerts for critical errors

- [ ] **Performance Monitoring**
  - [ ] Monitor CPU usage
  - [ ] Monitor memory usage
  - [ ] Monitor disk I/O
  - [ ] Monitor network usage
  - [ ] Set up performance alerts

## Backup & Recovery

- [ ] **Database Backups**
  - [ ] Configure DynamoDB point-in-time recovery
  - [ ] Set up daily automated backups
  - [ ] Test backup restoration procedure
  - [ ] Document recovery procedure

- [ ] **Data Backups**
  - [ ] Configure Redis persistence (AOF recommended)
  - [ ] Back up Redis data regularly
  - [ ] Store backups in separate location
  - [ ] Test backup restoration

- [ ] **Disaster Recovery**
  - [ ] Document RTO (Recovery Time Objective)
  - [ ] Document RPO (Recovery Point Objective)
  - [ ] Create disaster recovery plan
  - [ ] Test disaster recovery procedure

## Infrastructure

- [ ] **Server Setup**
  - [ ] Set up production server/EC2 instance
  - [ ] Configure security groups/firewall
  - [ ] Install Docker and Docker Compose
  - [ ] Configure SSH access
  - [ ] Set up automated updates

- [ ] **Load Balancing** (if applicable)
  - [ ] Configure load balancer
  - [ ] Set health check endpoints
  - [ ] Configure SSL termination
  - [ ] Set up sticky sessions if needed

- [ ] **Scalability**
  - [ ] Set up auto-scaling policies
  - [ ] Configure container orchestration (Docker Swarm/Kubernetes if needed)
  - [ ] Set up database read replicas if needed
  - [ ] Configure Redis replication/clustering

## Testing

- [ ] **Functionality Testing**
  - [ ] Test user registration
  - [ ] Test user login (email/password)
  - [ ] Test Google OAuth login
  - [ ] Test workflow creation
  - [ ] Test workflow execution
  - [ ] Test execution monitoring

- [ ] **Integration Testing**
  - [ ] Test API endpoints
  - [ ] Test database operations
  - [ ] Test Redis caching
  - [ ] Test job queue processing
  - [ ] Test email notifications (if applicable)

- [ ] **Security Testing**
  - [ ] Test unauthorized access
  - [ ] Test JWT token expiration
  - [ ] Test CORS policies
  - [ ] Test SQL injection prevention
  - [ ] Test XSS prevention
  - [ ] Test CSRF protection

- [ ] **Performance Testing**
  - [ ] Load testing with Apache JMeter
  - [ ] Stress testing
  - [ ] Concurrent user testing
  - [ ] Database query performance

## Documentation

- [ ] **Operations Documentation**
  - [ ] Create runbook for common tasks
  - [ ] Document troubleshooting procedures
  - [ ] Document escalation procedures
  - [ ] Create incident response plan

- [ ] **Deployment Documentation**
  - [ ] Document deployment process
  - [ ] Document rollback procedure
  - [ ] Document version tracking
  - [ ] Document change log

- [ ] **API Documentation**
  - [ ] Verify API documentation is current
  - [ ] Generate API documentation (Swagger/OpenAPI)
  - [ ] Document authentication requirements
  - [ ] Document rate limiting

## Final Verification

- [ ] **Pre-Launch Checklist**
  - [ ] All environment variables configured
  - [ ] SSL certificates installed and working
  - [ ] Database configured and accessible
  - [ ] Redis configured and accessible
  - [ ] Email service working (if applicable)
  - [ ] All tests passing
  - [ ] Performance benchmarks acceptable
  - [ ] Monitoring and alerts configured
  - [ ] Backup procedures tested
  - [ ] Incident response plan in place

- [ ] **Go-Live**
  - [ ] Notify stakeholders
  - [ ] Have rollback plan ready
  - [ ] Monitor closely for 24 hours
  - [ ] Have on-call support available
  - [ ] Document any issues

## Post-Deployment

- [ ] **Immediate (First Week)**
  - [ ] Monitor system 24/7
  - [ ] Verify all features working
  - [ ] Check performance metrics
  - [ ] Review logs for errors
  - [ ] Update documentation if needed

- [ ] **Follow-up (First Month)**
  - [ ] Collect performance data
  - [ ] Optimize slow queries
  - [ ] Optimize resource allocation
  - [ ] Plan capacity expansion if needed
  - [ ] Gather user feedback

- [ ] **Ongoing**
  - [ ] Monitor logs and errors
  - [ ] Apply security patches
  - [ ] Update dependencies
  - [ ] Optimize performance
  - [ ] Train team on new processes

## Rollback Procedure

If issues arise during deployment:

```bash
# Stop current services
docker-compose down

# Restore from backup
docker volume restore backup-redis-volume
docker-compose up -d

# Verify services
curl http://localhost:3000/health
```

## Contact Information

Document for your team:
- [ ] Emergency contact numbers
- [ ] Escalation path
- [ ] On-call schedule
- [ ] Support email/Slack
- [ ] CI/CD pipeline details
- [ ] Admin console access

---

**Notes:**
- Update this checklist as your deployment requirements change
- Keep this checklist in your repository for reference
- Review before each production deployment
- Update team on any new procedures
