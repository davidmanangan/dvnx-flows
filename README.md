# Workflow Engine

A modern workflow execution engine built with NestJS, Angular, DynamoDB, and Docker Compose. Leverages the Arazzo Workflow Specification for defining complex, multi-step workflows with support for API orchestration and data extraction.

## Features

- **Workflow Management**: Create, edit, publish, and manage workflows using the Arazzo Specification
- **Workflow Execution**: Execute workflows with real-time monitoring and logging
- **Authentication**: Google OAuth 2.0 and email/password authentication
- **Organizations**: Multi-tenant support with organization and member management
- **Real-time Monitoring**: Track workflow executions with live logs and status updates
- **Data Integration**: Extract data from multiple sources using Apify integration
- **Scalable Architecture**: Built with NestJS, Redis, and DynamoDB for high performance
- **Docker Compose**: One-command deployment with all services orchestrated

## Technology Stack

### Backend
- **Framework**: NestJS 10.2.10
- **Language**: TypeScript 5.0+
- **Database**: AWS DynamoDB with LocalStack for development
- **Cache**: Redis 7
- **Queue**: BullMQ 5.8.0
- **Authentication**: JWT + Google OAuth 2.0 (Passport.js)

### Frontend
- **Framework**: Angular 17+
- **Language**: TypeScript 5.0+
- **Styling**: Tailwind CSS
- **State Management**: NgRx (optional, for complex state)
- **Forms**: Reactive Forms
- **HTTP Client**: Angular HttpClient with Axios

### Infrastructure
- **Containerization**: Docker & Docker Compose
- **Reverse Proxy**: Nginx
- **Database**: DynamoDB Local (development) / AWS DynamoDB (production)
- **Message Queue**: Redis BullMQ

## Quick Start

### Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- Git

### Starting the Application

```bash
# Clone the repository
git clone <repository-url>
cd workflow-engine

# Create environment file
cp .env.development .env

# Start all services
docker-compose up -d

# Access the application
# Frontend: http://localhost:4200
# API: http://localhost:3000
# Nginx: http://localhost:80
```

For detailed setup instructions, see [GETTING_STARTED.md](./GETTING_STARTED.md).

## Project Structure

```
workflow-engine/
├── apps/
│   ├── api/                          # NestJS Backend
│   │   ├── src/
│   │   │   ├── main.ts               # Application entry point
│   │   │   ├── app.module.ts         # Root module
│   │   │   ├── auth/                 # Authentication module
│   │   │   ├── users/                # Users module
│   │   │   ├── organizations/        # Organizations module
│   │   │   ├── workflows/            # Workflows module
│   │   │   ├── executions/           # Executions module
│   │   │   ├── database/             # Database module (DynamoDB)
│   │   │   ├── cache/                # Cache module (Redis)
│   │   │   └── queue/                # Queue module (BullMQ)
│   │   └── package.json
│   └── frontend/                      # Angular Frontend
│       ├── src/
│       │   ├── app/
│       │   │   ├── app.component.ts
│       │   │   ├── app.module.ts
│       │   │   ├── auth/              # Auth module
│       │   │   ├── dashboard/         # Dashboard module
│       │   │   ├── workflows/         # Workflows module
│       │   │   ├── executions/        # Executions module
│       │   │   └── core/              # Core services & interceptors
│       │   ├── environments/
│       │   └── main.ts
│       └── package.json
├── design/                           # Design documentation
├── docker-compose.yml               # Docker Compose configuration
├── Dockerfile.api                   # API Dockerfile
├── Dockerfile.frontend              # Frontend Dockerfile
├── nginx.conf                       # Nginx configuration
├── .env.development                 # Development environment
├── .env.production                  # Production environment
├── GETTING_STARTED.md              # Setup guide
└── README.md                        # This file
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login with email/password
- `GET /api/auth/google` - Get Google OAuth URL
- `GET /api/auth/google/callback` - Google OAuth callback
- `GET /api/auth/oauth/status` - Get OAuth status
- `POST /api/auth/google/link` - Link Google account
- `POST /api/auth/google/disconnect` - Disconnect Google account

### Users

- `GET /api/users/profile` - Get current user profile
- `GET /api/users/:userId` - Get user by ID
- `PUT /api/users/:userId` - Update user
- `DELETE /api/users/:userId` - Delete user
- `GET /api/users` - List all users

### Organizations

- `POST /api/organizations` - Create organization
- `GET /api/organizations/my-organizations` - Get my organizations
- `GET /api/organizations/:organizationId` - Get organization
- `PUT /api/organizations/:organizationId` - Update organization
- `DELETE /api/organizations/:organizationId` - Delete organization
- `POST /api/organizations/:organizationId/members/:userId` - Add member
- `DELETE /api/organizations/:organizationId/members/:userId` - Remove member

### Workflows

- `POST /api/workflows` - Create workflow
- `GET /api/workflows/:workflowId` - Get workflow
- `PUT /api/workflows/:workflowId` - Update workflow
- `POST /api/workflows/:workflowId/publish` - Publish workflow
- `DELETE /api/workflows/:workflowId` - Delete workflow
- `GET /api/workflows/organization/:organizationId` - List organization workflows
- `GET /api/workflows/user/my-workflows` - List my workflows
- `POST /api/workflows/:workflowId/duplicate` - Duplicate workflow

### Executions

- `POST /api/executions/workflow/:workflowId/execute` - Execute workflow
- `GET /api/executions/:executionId` - Get execution
- `GET /api/executions/workflow/:workflowId` - Get workflow executions
- `GET /api/executions/organization/:organizationId` - Get organization executions
- `GET /api/executions/:executionId/logs` - Get execution logs
- `POST /api/executions/:executionId/logs` - Add execution log

## Environment Variables

### Required Variables

```env
# Server
NODE_ENV=development
PORT=3000

# JWT
JWT_SECRET=your-super-secret-key
JWT_EXPIRES_IN=24h

# Google OAuth
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback

# Database
DYNAMODB_REGION=us-east-1
DYNAMODB_ENDPOINT=http://localhost:8000

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Encryption
ENCRYPTION_KEY=your-encryption-key

# CORS
CORS_ORIGIN=http://localhost:4200
```

## Docker Compose Services

- **API** (port 3000): NestJS backend application
- **Frontend** (port 4200): Angular frontend application
- **DynamoDB** (port 8000): Local DynamoDB database
- **Redis** (port 6379): Redis cache and queue
- **Nginx** (ports 80/443): Reverse proxy and load balancer

## Development

### Running Locally Without Docker

```bash
# Install dependencies
cd apps/api && npm install
cd ../frontend && npm install

# Start API (requires Redis and DynamoDB running)
cd apps/api
npm run start:dev

# Start Frontend
cd apps/frontend
npm run start
```

### Building Production Images

```bash
docker-compose build --no-cache
```

### Running Tests

```bash
# Run all tests
docker-compose exec api npm test
docker-compose exec frontend npm test

# Run specific test
docker-compose exec api npm test -- src/auth/auth.service.spec.ts
```

## Deployment

For production deployment instructions, see [GETTING_STARTED.md#production-deployment](./GETTING_STARTED.md#production-deployment).

### AWS Deployment

1. Set up DynamoDB table in AWS
2. Configure Redis (ElastiCache)
3. Push Docker images to ECR
4. Deploy using ECS, EKS, or AppRunner

### Kubernetes Deployment

Helm charts and Kubernetes manifests are available in the `/deploy` directory.

## Documentation

- [Getting Started Guide](./GETTING_STARTED.md)
- [API Documentation](./design/API_SPECIFICATION.md)
- [Architecture Design](./design/ARCHITECTURE_DESIGN.md)
- [User Guide](./design/USAGE_GUIDE.md)
- [Database Schema](./design/DATA_MODEL.md)

## Troubleshooting

For common issues and solutions, see [GETTING_STARTED.md#troubleshooting](./GETTING_STARTED.md#troubleshooting).

### Common Issues

1. **Port Already in Use**: Change port in docker-compose.yml
2. **DynamoDB Connection Failed**: Verify DynamoDB container is running
3. **Redis Connection Failed**: Check Redis container health
4. **Frontend Blank Page**: Clear browser cache and rebuild frontend

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues and questions:

1. Check the [GETTING_STARTED.md](./GETTING_STARTED.md) guide
2. Review [API Documentation](./design/API_SPECIFICATION.md)
3. Open an issue on GitHub
4. Contact support@workflow-engine.com

## Changelog

### Version 1.0.0

- Initial release with core features
- NestJS backend with modular architecture
- Angular frontend with authentication
- DynamoDB for data persistence
- Redis for caching and job queues
- Docker Compose for development and deployment

## Acknowledgments

- Built with [NestJS](https://nestjs.com/)
- Frontend by [Angular](https://angular.io/)
- Powered by [AWS DynamoDB](https://aws.amazon.com/dynamodb/)
- Inspired by [Arazzo Specification](https://spec.openapis.org/oas/v3.1.0-arazzo)
