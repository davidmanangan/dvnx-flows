# Arazzo Workflow Specification Web App - Design Documentation

## Project Overview

This project is a Web Application that leverages the **Arazzo Workflow Specification** JSON structure to create, manage, and execute API workflows. The application provides a user-friendly UI for designing complex API orchestration workflows without requiring manual JSON editing.

## Tech Stack

- **Backend**: NestJS (Node.js framework)
- **Job Queue**: BullMQ (Redis-based task queue)
- **Database**: DynamoDB (NoSQL)
- **Containerization**: Docker & Docker Compose
- **Frontend**: Angular 17+ with TypeScript and Tailwind CSS

## Key Features

1. **Workflow Creation**: Visual interface to create Arazzo-compliant workflows
2. **Workflow Execution**: Execute workflows asynchronously using BullMQ
3. **User Management**: Multi-tenant support with organizations
4. **Workflow History**: Track execution history and logs
5. **API Integration**: Support for REST/GraphQL API calls within workflows
6. **Error Handling**: Retry logic and error notification
7. **Monitoring**: Real-time workflow status tracking

## Architecture Components

- **API Gateway**: REST API endpoints built with NestJS
- **Workflow Engine**: Arazzo specification processor
- **Job Queue**: BullMQ for asynchronous task processing
- **Database**: DynamoDB for persistence
- **Cache Layer**: Redis for session and workflow state
- **Docker Compose**: Orchestration of all services

## Documentation Structure

- [USAGE_GUIDE.md](USAGE_GUIDE.md) - Step-by-step guide for using the app and Apify integration
- [ARCHITECTURE.md](ARCHITECTURE.md) - System architecture and component relationships
- [DATA_MODEL.md](DATA_MODEL.md) - DynamoDB tables and data structures
- [API_DESIGN.md](API_DESIGN.md) - REST API endpoints and specifications
- [WORKFLOW_EXECUTION.md](WORKFLOW_EXECUTION.md) - Workflow processing and execution flow
- [DEPLOYMENT.md](DEPLOYMENT.md) - Docker and Docker Compose configuration
- [UI_COMPONENTS.md](UI_COMPONENTS.md) - Frontend component structure
- [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) - Implementation phases and timeline

## Next Steps

1. **For Users**: Start with [USAGE_GUIDE.md](USAGE_GUIDE.md) to learn how to use the app
2. **For Developers**: Review [ARCHITECTURE.md](ARCHITECTURE.md) and [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md)
3. Review architecture design
4. Finalize data models
5. Define API contracts
6. Implement core services
7. Set up development environment with Docker Compose
8. Build UI components
9. Integrate Apify API for data extraction

## Quick Start

### For End Users
1. Open the application
2. Sign up with Google SSO or email
3. Follow [USAGE_GUIDE.md](USAGE_GUIDE.md) to create your first workflow
4. Explore Apify integration for data extraction

### For Developers
1. Review the [ARCHITECTURE.md](ARCHITECTURE.md) for system design
2. Check [DEPLOYMENT.md](DEPLOYMENT.md) to set up local environment
3. Follow [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md) for development phases
4. Refer to [API_DESIGN.md](API_DESIGN.md) for API specifications
