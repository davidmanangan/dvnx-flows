# System Architecture

## High-Level Architecture

```mermaid
graph TB
    Client["Client Browser<br/>(Angular App)"]
    CDN["CDN<br/>Static Assets"]
    LB["Load Balancer"]

    subgraph "API Layer"
        AG["API Gateway<br/>(NestJS Port 3000)"]
        Auth["Auth Service"]
        WF["Workflow Service"]
        Exec["Execution Service"]
    end

    subgraph "Processing Layer"
        BQ["BullMQ<br/>(Job Queue)"]
        Redis["Redis<br/>(Cache & Queue)"]
        Engine["Workflow Engine<br/>(Arazzo Processor)"]
    end

    subgraph "Data Layer"
        DDB["DynamoDB<br/>(Primary Store)"]
        S3["S3<br/>(Workflow Artifacts)"]
    end

    Client -->|HTTP/HTTPS| LB
    LB --> AG
    Client -->|Static Files| CDN

    AG --> Auth
    AG --> WF
    AG --> Exec

    Auth --> Redis
    WF --> DDB
    Exec --> BQ

    BQ --> Redis
    BQ --> Engine
    Engine --> DDB
    Engine -->|External API Calls| ExtAPI["External APIs"]

    DDB --> S3

    style Client fill:#e1f5ff
    style AG fill:#fff3e0
    style BQ fill:#f3e5f5
    style DDB fill:#e8f5e9
```

## Google SSO Authentication Flow

```mermaid
sequenceDiagram
    participant User as User/Browser
    participant App as Angular Frontend
    participant API as API Gateway
    participant Google as Google OAuth
    participant DB as DynamoDB
    participant Cache as Redis

    User->>App: Click "Sign in with Google"
    App->>Google: Redirect to Google OAuth consent
    User->>Google: Authorize permissions
    Google->>App: Redirect to /auth/google/callback?code=...
    App->>API: POST /auth/google/callback with code
    API->>Google: Exchange code for access token
    Google-->>API: Return access token + user info
    API->>DB: Check if user exists by google_id
    alt New User
        API->>DB: Create new user + org
        API->>DB: Store OAuth token
    else Existing User
        API->>DB: Update last_login
        API->>DB: Refresh OAuth token if needed
    end
    API->>Cache: Store session with user info
    API-->>App: Return JWT + refresh token
    App->>App: Store tokens in secure storage
    App-->>User: Redirect to dashboard
```

## Authentication Architecture

```mermaid
graph TB
    UI["Frontend<br/>(Angular)"]

    subgraph "Auth Methods"
        LocalAuth["Local Auth<br/>(Email/Password)"]
        GoogleSSO["Google SSO<br/>(OAuth 2.0)"]
    end

    subgraph "API Layer"
        AuthGW["Auth Gateway"]
        LocalService["Local Auth Service"]
        GoogleService["Google Auth Service"]
        JWTValidator["JWT Validator"]
    end

    subgraph "Data Layer"
        UsersDB["Users Table"]
        OAuthDB["OAuth Tokens Table"]
        SessionCache["Session Cache<br/>(Redis)"]
    end

    subgraph "External"
        GoogleAuth["Google OAuth<br/>Servers"]
    end

    UI -->|Email/Password| LocalAuth
    UI -->|Sign with Google| GoogleSSO

    LocalAuth --> AuthGW
    GoogleSSO --> AuthGW

    AuthGW --> LocalService
    AuthGW --> GoogleService
    AuthGW --> JWTValidator

    LocalService --> UsersDB
    GoogleService --> GoogleAuth
    GoogleService --> UsersDB
    GoogleService --> OAuthDB

    JWTValidator --> SessionCache

    style GoogleSSO fill:#fff3e0
    style LocalAuth fill:#e8f5e9
    style GoogleAuth fill:#f3e5f5
```

## Component Descriptions

### API Gateway (NestJS)
- RESTful API endpoints
- Request validation and authentication
- Response serialization
- Rate limiting

### Authentication Service
- Local user login/registration
- Google OAuth 2.0 integration
- JWT token generation and validation
- OAuth token management and refresh
- Organization/workspace management
- Role-based access control (RBAC)
- Email verification for non-SSO users

### Workflow Service
- CRUD operations for workflows
- Workflow versioning
- Template management
- Workflow validation against Arazzo spec

### Execution Service
- Workflow execution orchestration
- Queue job creation
- Execution status tracking
- Result aggregation

### BullMQ Job Queue
- Asynchronous workflow execution
- Job retry logic
- Job scheduling
- Dead letter queue for failed jobs

### Workflow Engine
- Arazzo specification parsing
- Sequential/parallel step execution
- HTTP request handling
- Variable interpolation and expression evaluation
- Error handling and compensation

### DynamoDB
- Primary data store
- Tables: Users, Organizations, Workflows, Executions, Logs

### Redis
- Session management
- Execution state caching
- Queue management (BullMQ)
- Rate limiting

## Data Flow During Workflow Execution

```mermaid
sequenceDiagram
    participant UI as UI/Client
    participant API as API Gateway
    participant Svc as Workflow Service
    participant Queue as BullMQ Queue
    participant Engine as Workflow Engine
    participant ExtAPI as External API
    participant DB as DynamoDB
    participant Cache as Redis

    UI->>API: POST /workflows/:id/execute
    API->>Svc: Validate & Prepare Workflow
    Svc->>DB: Fetch Workflow Definition
    DB-->>Svc: Workflow JSON
    Svc->>Queue: Create Job with Workflow
    Queue-->>API: Job ID
    API-->>UI: Return Job ID

    Queue->>Engine: Dequeue & Process Job

    loop For Each Step in Workflow
        Engine->>Cache: Get Variable State
        Cache-->>Engine: Current Variables
        Engine->>ExtAPI: Execute HTTP Request
        ExtAPI-->>Engine: Response
        Engine->>Cache: Update Variables
        Engine->>DB: Log Step Execution
    end

    Engine->>DB: Store Execution Result
    Engine->>Cache: Update Job Status
    UI->>API: Poll /executions/:id/status
    API->>Cache: Get Execution Status
    Cache-->>API: Status
    API-->>UI: Return Status
```

## Multi-Tenant Architecture

```mermaid
graph TB
    subgraph "Organization A"
        UserA["User A<br/>Workspace"]
        WorkflowA["Workflows<br/>Org A"]
        ExecA["Executions<br/>Org A"]
    end

    subgraph "Organization B"
        UserB["User B<br/>Workspace"]
        WorkflowB["Workflows<br/>Org B"]
        ExecB["Executions<br/>Org B"]
    end

    subgraph "Shared Infrastructure"
        API["NestJS API<br/>Multi-tenant Context"]
        DDB["DynamoDB<br/>Partitioned by Org"]
        Redis["Redis<br/>Isolated Sessions"]
        BQ["BullMQ<br/>Shared Queue"]
    end

    UserA --> API
    UserB --> API

    API -->|org_id partition| DDB
    API -->|org_id prefix| Redis
    API -->|org_id tagging| BQ

    UserA --> WorkflowA
    UserB --> WorkflowB

    WorkflowA --> ExecA
    WorkflowB --> ExecB

    style API fill:#fff9c4
    style DDB fill:#c8e6c9
    style Redis fill:#bbdefb
    style BQ fill:#ffe0b2
```

## Deployment Architecture

```mermaid
graph TB
    Docker["Docker Compose Environment"]

    subgraph Containers
        App["API Container<br/>(NestJS)"]
        Cache["Redis Container<br/>(Cache & Queue)"]
        DB["LocalStack Container<br/>(DynamoDB Local)"]
        UI["Frontend Container<br/>(Angular)"]
    end

    subgraph Volumes
        Vol1["Data Volume<br/>(DynamoDB)"]
        Vol2["Config Volume"]
    end

    subgraph Networks
        Net["App Network<br/>docker-compose"]
    end

    Docker --> Containers
    Containers --> Volumes
    Containers --> Networks

    App -->|Port 3000| Net
    Cache -->|Port 6379| Net
    DB -->|Port 8000| Net
    UI -->|Port 3001| Net

    style Docker fill:#f0f4ff
    style App fill:#fff3e0
    style Cache fill:#f3e5f5
    style DB fill:#e8f5e9
```

## Service Communication Patterns

### Request-Response Pattern
- Synchronous HTTP requests from UI to API
- API to external APIs for workflow steps

### Pub-Sub Pattern
- Workflow execution events published to Redis/BullMQ
- UI polling for status updates

### Event-Driven Pattern
- Workflow completion triggers notifications
- Error events trigger alert mechanisms

## Security Architecture

```mermaid
graph TB
    Client["Client"]
    JWT["JWT Validation"]
    RBAC["RBAC Layer"]
    OrgIso["Organization Isolation"]
    DataEnc["Data Encryption"]

    Client -->|Token| JWT
    JWT -->|Valid| RBAC
    RBAC -->|Permission Check| OrgIso
    OrgIso -->|Org Partition| DataEnc

    style JWT fill:#ffccbc
    style RBAC fill:#ffccbc
    style OrgIso fill:#ffccbc
    style DataEnc fill:#ffccbc
```

## Scalability Considerations

1. **Horizontal Scaling**: Multiple NestJS instances behind load balancer
2. **Database Scaling**: DynamoDB auto-scaling for throughput
3. **Queue Scaling**: Multiple workers consuming from BullMQ
4. **Caching**: Redis for frequently accessed data
5. **CDN**: Static assets distribution
6. **Connection Pooling**: Database connection management
