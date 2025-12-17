# Implementation Roadmap & Technical Specifications

## Project Phases

```mermaid
gantt
    title Arazzo Workflow Web App Implementation Timeline
    dateFormat YYYY-MM-DD

    section Phase 1
    Project Setup :phase1, 2025-01-01, 30d
    Database Schema :phase1a, after phase1, 20d
    API Foundation :phase1b, after phase1a, 20d

    section Phase 2
    Core Workflow Engine :phase2, after phase1b, 45d
    UI Framework & Auth :phase2a, after phase1b, 30d
    Workflow Builder MVP :phase2b, after phase2a, 35d

    section Phase 3
    Advanced Features :phase3, after phase2b, 40d
    Execution Monitoring :phase3a, after phase2b, 30d
    Analytics Dashboard :phase3b, after phase3a, 25d

    section Phase 4
    Testing & QA :phase4, after phase3b, 30d
    Documentation :phase4a, after phase3b, 20d
    Production Deployment :phase4b, after phase4a, 15d
```

## Phase 1: Project Setup & Foundation

### Objectives
- Set up project structure and tooling
- Configure Docker environment
- Implement database schemas
- Create API foundation

### Deliverables

#### 1.1 Project Initialization
```mermaid
graph TD
    A["Initialize Monorepo"]
    B["NestJS API Setup"]
    C["Angular Frontend Setup"]
    D["Shared Types Setup"]
    E["Docker Compose"]

    A --> B
    A --> C
    A --> D
    B --> E
    C --> E

    style B fill:#fff9c4
    style C fill:#fff9c4
    style E fill:#c8e6c9
```

**Tasks:**
- [ ] Create monorepo structure (Nx or Yarn Workspaces)
- [ ] Set up NestJS project with TypeScript
- [ ] Set up Angular project with Angular CLI
- [ ] Configure shared types/interfaces
- [ ] Set up linting (ESLint) and formatting (Prettier)
- [ ] Configure Git hooks (Husky)

#### 1.2 Database & Infrastructure
```sql
-- Create base tables
CREATE TABLE users (...)
CREATE TABLE organizations (...)
CREATE TABLE workflows (...)
CREATE TABLE executions (...)
CREATE TABLE execution_logs (...)
```

**Tasks:**
- [ ] Design and implement DynamoDB tables
- [ ] Add OAuth Tokens table schema
- [ ] Create database indexes for OAuth lookups

#### 1.3 API Foundation
```
NestJS Modules:
├── AuthModule
│   ├── AuthService
│   ├── LocalAuthService
│   ├── GoogleOAuthService
│   ├── JwtStrategy
│   ├── GoogleStrategy
│   └── AuthController
├── UsersModule
├── OrganizationsModule
└── CommonModule
```

**Tasks:**
- [ ] Implement local authentication (JWT)
- [ ] Set up Google OAuth 2.0 integration
- [ ] Implement OAuth token encryption/storage
- [ ] Set up email verification flow
- [ ] Implement user linking (multiple auth providers)
- [ ] Set up database service layer
- [ ] Implement error handling middleware
- [ ] Set up request validation pipes
- [ ] Configure CORS and security headers

## Phase 2: Core Features Development

### Objectives
- Implement workflow management
- Build workflow execution engine
- Create workflow builder UI
- Implement user authentication flow

### 2.1 Workflow Management API

```typescript
// Workflow Service
@Injectable()
export class WorkflowService {
  async createWorkflow(input: CreateWorkflowDto): Promise<Workflow> {
    // Validate Arazzo spec
    // Store in DynamoDB
    // Return created workflow
  }

  async executeWorkflow(
    workflowId: string,
    variables: Record<string, any>
  ): Promise<Execution> {
    // Create execution record
    // Queue job in BullMQ
    // Return execution ID
  }
}
```

**Tasks:**
- [ ] Implement CRUD operations for workflows
- [ ] Add workflow versioning
- [ ] Implement Arazzo spec validation
- [ ] Set up workflow publishing flow

### 2.2 Workflow Execution Engine

```typescript
// Workflow Execution Processor
@Processor('workflows')
export class WorkflowProcessor {
  @Process()
  async processWorkflow(job: Job<WorkflowExecutionPayload>) {
    const { workflowId, executionId, variables } = job.data;

    // Parse Arazzo spec
    // Initialize execution context
    // Execute steps sequentially/parallel
    // Handle errors and retries
    // Store results
  }
}
```

**Tasks:**
- [ ] Implement step executor for HTTP requests
- [ ] Implement conditional step logic
- [ ] Implement loop step logic
- [ ] Implement parallel execution
- [ ] Add retry mechanism
- [ ] Implement error handling

### 2.3 Frontend Structure

```
frontend/src/
├── app/
│   ├── components/
│   │   ├── auth/
│   │   ├── workflow/
│   │   └── execution/
│   ├── pages/
│   │   ├── login.component.ts
│   │   ├── dashboard.component.ts
│   │   ├── workflow-builder.component.ts
│   │   └── execution.component.ts
│   ├── services/
│   │   ├── api.service.ts
│   │   └── websocket.service.ts
│   ├── store/
│   │   ├── auth/
│   │   ├── workflow/
│   │   └── execution/
│   ├── app.module.ts
│   └── app.component.ts
├── assets/
├── environments/
└── main.ts
```

**Tasks:**
- [ ] Set up routing structure
- [ ] Implement authentication UI
- [ ] Create main layout
- [ ] Set up API service layer
- [ ] Implement state management

### 2.4 Workflow Builder

```typescript
// Workflow Builder Component
interface WorkflowBuilderProps {
  workflowId?: string;
  onSave: (workflow: Workflow) => Promise<void>;
}

export function WorkflowBuilder({ workflowId, onSave }: WorkflowBuilderProps) {
  // Drag-drop canvas
  // Step configuration panel
  // Variable management
  // Save/publish functionality
}
```

**Tasks:**
- [ ] Implement drag-drop canvas
- [ ] Create step palette
- [ ] Implement step configuration form
- [ ] Add variable management
- [ ] Implement save/publish

## Phase 3: Advanced Features

### 3.1 Real-time Execution Monitoring

```typescript
@SubscribeMessage('execute:monitor')
handleExecutionMonitor(
  @MessageBody() data: { executionId: string },
  @ConnectedSocket() client: Socket
) {
  // Subscribe to execution events
  // Send step updates in real-time
  // Send variable changes
  // Send completion status
}
```

**Tasks:**
- [ ] Implement WebSocket connection
- [ ] Add execution event streaming
- [ ] Create real-time status updates
- [ ] Implement log streaming

### 3.2 Analytics Dashboard

```
Analytics Features:
- Workflow execution statistics
- Success/failure rates
- Execution duration trends
- API usage metrics
- Error rate tracking
- Performance metrics
```

**Tasks:**
- [ ] Aggregate execution data
- [ ] Create analytics queries
- [ ] Build dashboard UI
- [ ] Implement charts and visualizations
- [ ] Add date range filtering

### 3.3 Additional Features

**Tasks:**
- [ ] Workflow templates
- [ ] Workflow import/export
- [ ] API rate limiting
- [ ] Webhook support
- [ ] Scheduled workflow execution
- [ ] Workflow cloning

## Phase 4: Testing & Deployment

### 4.1 Testing

```
Test Coverage:
├── Unit Tests (70%+ coverage)
├── Integration Tests
├── E2E Tests
└── Performance Tests
```

**Tasks:**
- [ ] Write unit tests for services
- [ ] Write integration tests for API
- [ ] Write E2E tests for workflows
- [ ] Set up test CI/CD pipeline
- [ ] Load testing

### 4.2 Documentation

**Tasks:**
- [ ] API documentation (Swagger/OpenAPI)
- [ ] User guide
- [ ] Developer guide
- [ ] Architecture documentation
- [ ] Deployment guide

### 4.3 Production Deployment

**Tasks:**
- [ ] Set up AWS infrastructure
- [ ] Configure RDS for production database
- [ ] Set up CloudWatch monitoring
- [ ] Configure CloudFront CDN
- [ ] Set up CI/CD pipeline
- [ ] Configure auto-scaling
- [ ] Set up backup strategy

## Technology Stack Details

### Backend

```typescript
// key dependencies
{
  "@nestjs/core": "^10.0.0",
  "@nestjs/jwt": "^12.0.0",
  "bullmq": "^4.0.0",
  "@aws-sdk/client-dynamodb": "^3.0.0",
  "redis": "^4.0.0",
  "joi": "^17.0.0",
  "class-validator": "^0.14.0"
}
```

### Frontend

```json
{
  "@angular/core": "^17.0.0",
  "@angular/common": "^17.0.0",
  "@angular/router": "^17.0.0",
  "@ngrx/store": "^17.0.0",
  "@ngrx/effects": "^17.0.0",
  "rxjs": "^7.8.0",
  "@angular/forms": "^17.0.0",
  "socket.io-client": "^4.0.0",
  "tailwindcss": "^3.0.0",
  "@angular/material": "^17.0.0"
}
```

## Development Workflow

```mermaid
graph TD
    Feature["Feature Branch"]
    Commit["Commit & Push"]
    PR["Create Pull Request"]
    CI["Run CI Tests"]
    Review["Code Review"]
    Merge["Merge to Main"]
    Deploy["Deploy to Staging"]
    Test["QA Testing"]
    Release["Release to Production"]

    Feature --> Commit
    Commit --> PR
    PR --> CI
    CI -->|Pass| Review
    Review -->|Approve| Merge
    Merge --> Deploy
    Deploy --> Test
    Test -->|Pass| Release

    style CI fill:#fff9c4
    style Review fill:#c8e6c9
    style Deploy fill:#c8e6c9
```

## Deployment Strategy

```mermaid
graph TB
    Main["Main Branch"]

    subgraph "Dev Environment"
        DevDeploy["Docker Compose"]
        DevTest["Manual Testing"]
    end

    subgraph "Staging Environment"
        StagingK8s["Kubernetes"]
        StagingTest["E2E Testing"]
        StagingMonitor["Monitoring"]
    end

    subgraph "Production Environment"
        ProdK8s["Kubernetes"]
        ProdMonitor["CloudWatch"]
        ProdBackup["Backup"]
    end

    Main -->|Push| DevDeploy
    DevDeploy --> DevTest
    DevTest -->|Pass| StagingK8s
    StagingK8s --> StagingTest
    StagingTest -->|Pass| StagingMonitor
    StagingMonitor -->|Approved| ProdK8s
    ProdK8s --> ProdMonitor
    ProdK8s --> ProdBackup

    style Main fill:#e3f2fd
    style DevDeploy fill:#c8e6c9
    style StagingK8s fill:#fff9c4
    style ProdK8s fill:#ffccbc
```

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| **API Response Time** | < 200ms (p95) | CloudWatch metrics |
| **Workflow Success Rate** | > 99.5% | DynamoDB executions |
| **System Uptime** | 99.9% | CloudWatch alarms |
| **Code Coverage** | > 80% | Karma/Jasmine coverage reports |
| **Deployment Frequency** | 2+ per week | Git commits |
| **MTTR** | < 15 minutes | CloudWatch incidents |
| **Database Query Time** | < 50ms (p95) | DynamoDB metrics |

## Risk Management

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|-----------|
| **Data Loss** | Low | Critical | DynamoDB backups, cross-region replication |
| **Performance Degradation** | Medium | High | Load testing, auto-scaling, caching |
| **Security Breach** | Low | Critical | Security audits, WAF, encryption |
| **Integration Issues** | Medium | Medium | Extensive testing, mock APIs |
| **Scalability Issues** | Low | High | Load testing, distributed architecture |

## Team Structure

```
Team:
├── Backend Developer (2)
├── Frontend Developer (2)
├── DevOps Engineer (1)
├── QA Engineer (1)
└── Tech Lead (1)
```

## Resource Requirements

### Development Environment

- 16GB RAM per developer
- 100GB SSD per developer
- Docker installation
- IDE (VS Code, WebStorm)

### Infrastructure

- AWS Account
- S3 buckets for workflows
- RDS instance (production)
- ECS/EKS for orchestration
- CloudWatch for monitoring

## Google SSO Implementation Guide

### Prerequisites

1. **Google Cloud Project Setup**
   - Create project in Google Cloud Console
   - Enable Google+ API
   - Create OAuth 2.0 credentials (Web application)
   - Add authorized redirect URIs:
     - Development: `http://localhost:3000/auth/google/callback`
     - Staging: `https://staging.flows.app/auth/google/callback`
     - Production: `https://flows.app/auth/google/callback`

2. **Required npm Packages**
   ```json
   {
     "@nestjs/passport": "^10.0.0",
     "passport-google-oauth20": "^2.0.0",
     "crypto-js": "^4.1.0"
   }
   ```

### Backend Implementation

1. **Google OAuth Module**
   ```typescript
   // src/auth/strategies/google.strategy.ts
   import { PassportStrategy } from '@nestjs/passport';
   import { Strategy, VerifyCallback } from 'passport-google-oauth20';

   @Injectable()
   export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
     constructor(private authService: AuthService) {
       super({
         clientID: process.env.GOOGLE_CLIENT_ID,
         clientSecret: process.env.GOOGLE_CLIENT_SECRET,
         callbackURL: process.env.GOOGLE_CALLBACK_URL,
         scope: ['profile', 'email'],
       });
     }

     async validate(
       accessToken: string,
       refreshToken: string,
       profile: any,
       done: VerifyCallback,
     ) {
       const { id, name, emails, photos } = profile;
       const user = await this.authService.validateGoogleUser({
         googleId: id,
         email: emails[0].value,
         firstName: name.givenName,
         lastName: name.familyName,
         avatarUrl: photos[0].value,
         accessToken,
         refreshToken,
       });
       done(null, user);
     }
   }
   ```

2. **OAuth Token Encryption**
   ```typescript
   // src/auth/services/oauth-token.service.ts
   export class OAuthTokenService {
     encrypt(token: string): string {
       return CryptoJS.AES.encrypt(
         token,
         process.env.OAUTH_ENCRYPTION_KEY
       ).toString();
     }

     decrypt(encryptedToken: string): string {
       return CryptoJS.AES.decrypt(
         encryptedToken,
         process.env.OAUTH_ENCRYPTION_KEY
       ).toString(CryptoJS.enc.Utf8);
     }
   }
   ```

### Frontend Implementation

1. **Google Login Button (Angular)**
   ```typescript
   // src/app/auth/google-login.component.ts
   export class GoogleLoginComponent {
     googleClientId = environment.googleClientId;

     onGoogleLoginSuccess(response: any) {
       this.authService.loginWithGoogle(response.credential)
         .subscribe(token => {
           this.router.navigate(['/dashboard']);
         });
     }
   }
   ```

### Security Considerations

- [ ] Use PKCE (Proof Key for Code Exchange) for mobile clients
- [ ] Validate state parameter to prevent CSRF
- [ ] Encrypt OAuth tokens at rest
- [ ] Implement token refresh logic
- [ ] Use HTTPS only for OAuth callbacks
- [ ] Rate limit OAuth endpoints
- [ ] Implement account linking with verification
- [ ] Log all OAuth authentication events

### Testing

- [ ] Unit tests for OAuth flow
- [ ] Integration tests with mock Google OAuth
- [ ] E2E tests for complete login flow
- [ ] Security tests for token handling
- [ ] Test account linking scenarios
