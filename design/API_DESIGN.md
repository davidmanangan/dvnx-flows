# API Design Specification

## API Overview

```mermaid
graph TB
    Auth["Authentication<br/>Endpoints"]
    Users["User Management<br/>Endpoints"]
    Orgs["Organization<br/>Endpoints"]
    Workflows["Workflow<br/>Endpoints"]
    Executions["Execution<br/>Endpoints"]
    Variables["Variables<br/>Endpoints"]
    Analytics["Analytics<br/>Endpoints"]

    Client["Client"]

    Client --> Auth
    Client --> Users
    Client --> Orgs
    Client --> Workflows
    Client --> Executions
    Client --> Variables
    Client --> Analytics

    style Auth fill:#ffccbc
    style Users fill:#b2dfdb
    style Orgs fill:#b2dfdb
    style Workflows fill:#fff9c4
    style Executions fill:#fff9c4
    style Variables fill:#f0f4ff
    style Analytics fill:#e1bee7
```

## Authentication Endpoints

### Email/Password Login
```
POST /auth/login
Content-Type: application/json

Request:
{
  "email": "user@example.com",
  "password": "secure_password"
}

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "user_id": "usr_123abc",
    "email": "user@example.com",
    "first_name": "John",
    "last_name": "Doe",
    "org_id": "org_456def",
    "role": "editor",
    "auth_provider": "local"
  },
  "expires_in": 3600
}
```

### Email/Password Register
```
POST /auth/register
Content-Type: application/json

Request:
{
  "email": "newuser@example.com",
  "password": "secure_password",
  "first_name": "Jane",
  "last_name": "Smith",
  "org_name": "My Organization"
}

Response:
{
  "user_id": "usr_789def",
  "email": "newuser@example.com",
  "org_id": "org_new123",
  "auth_provider": "local",
  "message": "User registered successfully. Please verify your email."
}
```

### Google OAuth Initiation
```
GET /auth/google
Query Parameters:
- redirect_uri: Frontend callback URL (optional, uses configured default)

Redirects to:
https://accounts.google.com/o/oauth2/v2/auth?
  client_id=YOUR_CLIENT_ID&
  redirect_uri=http://localhost:4200/auth/google/callback&
  scope=openid%20email%20profile&
  response_type=code&
  state=<random_state>
```

### Google OAuth Callback
```
GET /auth/google/callback?code=<authorization_code>&state=<state>

Response (on success, redirects to frontend):
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "user_id": "usr_456def",
    "email": "user@gmail.com",
    "first_name": "Jane",
    "last_name": "Smith",
    "avatar_url": "https://lh3.googleusercontent.com/...",
    "org_id": "org_auto123",
    "role": "editor",
    "auth_provider": "google",
    "email_verified": true
  },
  "expires_in": 3600,
  "is_new_user": true
}
```

### Check OAuth Connection Status
```
GET /auth/oauth/status
Authorization: Bearer <access_token>

Response:
{
  "connected_providers": ["google"],
  "google": {
    "email": "user@gmail.com",
    "connected_at": 1702738400000,
    "can_disconnect": true
  }
}
```

### Link Google Account to Existing User
```
POST /auth/google/link
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "code": "<authorization_code>"
}

Response:
{
  "message": "Google account linked successfully",
  "user": {
    "user_id": "usr_123abc",
    "auth_provider": "local",
    "connected_providers": ["google"],
    "google_email": "user@gmail.com"
  }
}
```

### Disconnect OAuth Provider
```
DELETE /auth/oauth/google/disconnect
Authorization: Bearer <access_token>

Response:
{
  "message": "Google account disconnected",
  "user": {
    "user_id": "usr_123abc",
    "connected_providers": []
  }
}
```

### Refresh Token
```
POST /auth/refresh
Authorization: Bearer <refresh_token>

Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "expires_in": 3600
}
```

### Logout
```
POST /auth/logout
Authorization: Bearer <access_token>

Response:
{
  "message": "Logged out successfully"
}
```

## Workflow Endpoints

### Create Workflow
```
POST /workflows
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "name": "Customer Onboarding",
  "description": "Automated customer onboarding process",
  "tags": ["onboarding", "customer"],
  "arazzo_spec": {
    "arazzo": "1.0.0",
    "info": {
      "title": "Customer Onboarding",
      "version": "1.0.0"
    },
    "workflows": {
      "onboarding": {
        "steps": [
          {
            "stepId": "step_1",
            "type": "http",
            "requestUri": "https://api.example.com/customers",
            "method": "POST",
            "requestBody": {
              "email": "${{inputs.email}}"
            }
          }
        ]
      }
    }
  }
}

Response:
{
  "workflow_id": "wf_789ghi",
  "org_id": "org_456def",
  "name": "Customer Onboarding",
  "version": 1,
  "status": "draft",
  "created_at": 1702738400000,
  "created_by": "usr_123abc"
}
```

### Get Workflow
```
GET /workflows/:workflow_id
Authorization: Bearer <access_token>

Response:
{
  "workflow_id": "wf_789ghi",
  "org_id": "org_456def",
  "name": "Customer Onboarding",
  "description": "Automated customer onboarding process",
  "version": 1,
  "status": "draft",
  "arazzo_spec": { ... },
  "tags": ["onboarding", "customer"],
  "created_at": 1702738400000,
  "updated_at": 1702738400000,
  "created_by": "usr_123abc",
  "updated_by": "usr_123abc",
  "execution_count": 0
}
```

### List Workflows
```
GET /workflows?status=published&tags=onboarding&limit=20&offset=0
Authorization: Bearer <access_token>

Query Parameters:
- status: draft|published|archived (optional)
- tags: comma-separated (optional)
- limit: 1-100 (default: 20)
- offset: pagination offset (default: 0)
- sort_by: name|created_at|updated_at (default: created_at)
- sort_order: asc|desc (default: desc)

Response:
{
  "workflows": [
    {
      "workflow_id": "wf_789ghi",
      "name": "Customer Onboarding",
      "status": "published",
      "version": 1,
      "execution_count": 42,
      "created_at": 1702738400000,
      "updated_at": 1702738400000
    }
  ],
  "total_count": 1,
  "limit": 20,
  "offset": 0
}
```

### Update Workflow
```
PUT /workflows/:workflow_id
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "name": "Customer Onboarding v2",
  "description": "Updated onboarding process",
  "arazzo_spec": { ... },
  "tags": ["onboarding", "customer", "automated"]
}

Response:
{
  "workflow_id": "wf_789ghi",
  "version": 2,
  "status": "draft",
  "updated_at": 1702738405000,
  "updated_by": "usr_123abc"
}
```

### Publish Workflow
```
PUT /workflows/:workflow_id/publish
Authorization: Bearer <access_token>

Response:
{
  "workflow_id": "wf_789ghi",
  "status": "published",
  "version": 1,
  "published_at": 1702738410000
}
```

### Delete Workflow
```
DELETE /workflows/:workflow_id
Authorization: Bearer <access_token>

Response:
{
  "workflow_id": "wf_789ghi",
  "message": "Workflow archived successfully"
}
```

### Validate Workflow
```
POST /workflows/validate
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "arazzo_spec": { ... }
}

Response:
{
  "valid": true,
  "errors": [],
  "warnings": []
}
```

## Execution Endpoints

### Execute Workflow
```
POST /workflows/:workflow_id/execute
Authorization: Bearer <access_token>
Content-Type: application/json

Request:
{
  "variables": {
    "email": "customer@example.com",
    "customer_id": "cust_001"
  },
  "async": true
}

Response:
{
  "execution_id": "exec_xyz123",
  "workflow_id": "wf_789ghi",
  "status": "pending",
  "triggered_at": 1702738420000,
  "estimated_duration": 5000
}
```

### Get Execution Status
```
GET /executions/:execution_id
Authorization: Bearer <access_token>

Response:
{
  "execution_id": "exec_xyz123",
  "workflow_id": "wf_789ghi",
  "status": "running",
  "progress": {
    "current_step": 2,
    "total_steps": 5
  },
  "started_at": 1702738420000,
  "current_variables": {
    "email": "customer@example.com",
    "user_id": "usr_456"
  }
}
```

### Get Execution Results
```
GET /executions/:execution_id/results
Authorization: Bearer <access_token>

Response:
{
  "execution_id": "exec_xyz123",
  "workflow_id": "wf_789ghi",
  "status": "completed",
  "input_variables": {
    "email": "customer@example.com",
    "customer_id": "cust_001"
  },
  "output_variables": {
    "user_id": "usr_456",
    "onboarded": true,
    "access_token": "token_..."
  },
  "error_message": null,
  "started_at": 1702738420000,
  "completed_at": 1702738425000,
  "duration_ms": 5000
}
```

### Get Execution Logs
```
GET /executions/:execution_id/logs?limit=50&offset=0
Authorization: Bearer <access_token>

Query Parameters:
- limit: 1-100 (default: 50)
- offset: pagination offset (default: 0)
- step_id: filter by step (optional)

Response:
{
  "logs": [
    {
      "step_number": 1,
      "step_id": "step_create_user",
      "step_name": "Create User",
      "status": "completed",
      "request_data": {
        "method": "POST",
        "url": "https://api.example.com/users",
        "body": {"email": "customer@example.com"}
      },
      "response_data": {
        "status": 201,
        "body": {"id": "usr_456"}
      },
      "duration_ms": 1000,
      "started_at": 1702738420000,
      "completed_at": 1702738421000
    }
  ],
  "total_count": 5,
  "limit": 50,
  "offset": 0
}
```

### List Executions
```
GET /workflows/:workflow_id/executions?status=completed&limit=20&offset=0
Authorization: Bearer <access_token>

Query Parameters:
- status: pending|running|completed|failed|cancelled (optional)
- limit: 1-100 (default: 20)
- offset: pagination offset (default: 0)
- start_date: ISO 8601 timestamp (optional)
- end_date: ISO 8601 timestamp (optional)

Response:
{
  "executions": [
    {
      "execution_id": "exec_xyz123",
      "workflow_id": "wf_789ghi",
      "status": "completed",
      "duration_ms": 5000,
      "started_at": 1702738420000,
      "completed_at": 1702738425000
    }
  ],
  "total_count": 42,
  "limit": 20,
  "offset": 0
}
```

### Cancel Execution
```
POST /executions/:execution_id/cancel
Authorization: Bearer <access_token>

Response:
{
  "execution_id": "exec_xyz123",
  "status": "cancelled",
  "cancelled_at": 1702738430000
}
```

## Variables Endpoints

### Get Variables
```
GET /executions/:execution_id/variables
Authorization: Bearer <access_token>

Response:
{
  "variables": {
    "email": "customer@example.com",
    "user_id": "usr_456",
    "onboarded": true,
    "access_token": "token_..."
  }
}
```

### Get Variable History
```
GET /executions/:execution_id/variables/:variable_name/history
Authorization: Bearer <access_token>

Response:
{
  "variable_name": "user_id",
  "history": [
    {
      "value": "usr_456",
      "updated_at": 1702738421000,
      "updated_by": "step_1"
    }
  ]
}
```

## Analytics Endpoints

### Get Workflow Statistics
```
GET /workflows/:workflow_id/statistics
Authorization: Bearer <access_token>

Query Parameters:
- period: 24h|7d|30d|90d (default: 7d)

Response:
{
  "workflow_id": "wf_789ghi",
  "total_executions": 150,
  "successful_executions": 145,
  "failed_executions": 5,
  "success_rate": 96.67,
  "average_duration_ms": 4850,
  "min_duration_ms": 2100,
  "max_duration_ms": 12500,
  "executions_by_day": [...]
}
```

### Get Organization Analytics
```
GET /organizations/analytics
Authorization: Bearer <access_token>

Response:
{
  "org_id": "org_456def",
  "total_workflows": 15,
  "total_executions": 500,
  "active_workflows": 12,
  "success_rate": 94.2,
  "total_users": 5,
  "api_calls_this_month": 5432
}
```

## Error Responses

### Standard Error Format
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid workflow specification",
    "details": [
      {
        "field": "arazzo_spec.workflows",
        "message": "At least one workflow must be defined"
      }
    ],
    "timestamp": 1702738400000
  }
}
```

### Common Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| UNAUTHORIZED | 401 | Invalid or missing authentication token |
| FORBIDDEN | 403 | User lacks required permissions |
| NOT_FOUND | 404 | Resource not found |
| VALIDATION_ERROR | 400 | Invalid request data |
| CONFLICT | 409 | Resource conflict (e.g., duplicate) |
| RATE_LIMIT | 429 | Too many requests |
| INTERNAL_ERROR | 500 | Server error |
| SERVICE_UNAVAILABLE | 503 | Service temporarily unavailable |

## Rate Limiting

```
Rate Limits per minute:
- Free tier: 60 requests/min
- Pro tier: 600 requests/min
- Enterprise: Custom

Headers:
X-RateLimit-Limit: 600
X-RateLimit-Remaining: 599
X-RateLimit-Reset: 1702738460
```

## API Versioning

```
API Version: v1

URL Pattern: /api/v1/...
Header: X-API-Version: 1

Deprecation: X-Deprecation-Warning header included in v1 endpoints
scheduled for removal
```

## WebSocket Streaming (Real-time Updates)

```
Connection:
GET /ws/executions/:execution_id
Authorization: Bearer <access_token>

Message Types:
1. execution-started
2. step-started
3. step-completed
4. step-failed
5. execution-completed
6. variable-updated
7. error

Example Message:
{
  "type": "step-completed",
  "timestamp": 1702738421000,
  "data": {
    "step_id": "step_1",
    "step_name": "Create User",
    "duration_ms": 1000,
    "status": "completed"
  }
}
```
