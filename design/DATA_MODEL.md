# Data Model Design

## DynamoDB Tables Overview

```mermaid
graph TB
    Users["Users Table<br/>PK: user_id"]
    Orgs["Organizations Table<br/>PK: org_id"]
    Workflows["Workflows Table<br/>PK: workflow_id<br/>GSI: org_id-created_at"]
    Executions["Executions Table<br/>PK: execution_id<br/>GSI: workflow_id-created_at"]
    ExecutionLogs["Execution Logs Table<br/>PK: execution_id<br/>SK: step_number"]
    Variables["Workflow Variables Table<br/>PK: execution_id<br/>SK: variable_name"]
    AuditLog["Audit Log Table<br/>PK: org_id<br/>SK: timestamp"]

    Users -->|Belongs to| Orgs
    Orgs -->|Contains| Workflows
    Workflows -->|Has| Executions
    Executions -->|Generates| ExecutionLogs
    Executions -->|Stores| Variables
    Orgs -->|Logged in| AuditLog

    style Users fill:#bbdefb
    style Orgs fill:#bbdefb
    style Workflows fill:#c8e6c9
    style Executions fill:#fff9c4
    style ExecutionLogs fill:#fff9c4
    style Variables fill:#f0f4ff
    style AuditLog fill:#ffccbc
```

## Table Schemas

### Users Table

| Attribute | Type | Description |
|-----------|------|-------------|
| user_id | String (PK) | Unique user identifier (UUID) |
| org_id | String (GSI) | Organization ID (for queries) |
| email | String | User email (unique) |
| password_hash | String | Bcrypt hashed password (optional for SSO users) |
| auth_provider | String | ENUM: local, google, github (default: local) |
| google_id | String | Google OAuth 2.0 sub identifier |
| github_id | String | GitHub OAuth identifier |
| first_name | String | User's first name |
| last_name | String | User's last name |
| avatar_url | String | Profile avatar URL |
| role | String | ENUM: admin, editor, viewer |
| status | String | ENUM: active, inactive, suspended |
| email_verified | Boolean | Whether email is verified |
| created_at | Number | Timestamp in milliseconds |
| updated_at | Number | Timestamp in milliseconds |
| last_login | Number | Last login timestamp |
| preferences | Map | User settings (theme, notifications, etc.) |

```json
{
  "user_id": "usr_123abc",
  "org_id": "org_456def",
  "email": "user@gmail.com",
  "password_hash": null,
  "auth_provider": "google",
  "google_id": "118364750334088348175",
  "github_id": null,
  "first_name": "John",
  "last_name": "Doe",
  "avatar_url": "https://lh3.googleusercontent.com/...",
  "role": "editor",
  "status": "active",
  "email_verified": true,
  "created_at": 1702738400000,
  "updated_at": 1702738400000,
  "last_login": 1702738400000,
  "preferences": {
    "theme": "dark",
    "notifications_enabled": true
  }
}
```

### OAuth Tokens Table

| Attribute | Type | Description |
|-----------|------|-----------|
| token_id | String (PK) | Unique token identifier (UUID) |
| user_id | String (GSI) | Associated user ID |
| provider | String | OAuth provider (google, github) |
| access_token | String | Encrypted OAuth access token |
| refresh_token | String | Encrypted refresh token |
| token_expires_at | Number | Token expiration timestamp |
| scope | String | OAuth scopes granted |
| created_at | Number | Token creation timestamp |
| updated_at | Number | Last update timestamp |

```json
{
  "token_id": "tok_oauth_123",
  "user_id": "usr_123abc",
  "provider": "google",
  "access_token": "encrypted_token_...",
  "refresh_token": "encrypted_refresh_...",
  "token_expires_at": 1702825200000,
  "scope": "openid email profile",
  "created_at": 1702738400000,
  "updated_at": 1702738400000
}
```

### Organizations Table

| Attribute | Type | Description |
|-----------|------|-------------|
| org_id | String (PK) | Unique organization identifier (UUID) |
| name | String | Organization name |
| description | String | Organization description |
| owner_id | String | User ID of organization owner |
| plan | String | ENUM: free, pro, enterprise |
| members_count | Number | Number of members |
| status | String | ENUM: active, inactive |
| created_at | Number | Creation timestamp |
| updated_at | Number | Last update timestamp |
| metadata | Map | Custom organization data |

```json
{
  "org_id": "org_456def",
  "name": "Acme Corporation",
  "description": "API workflow automation for Acme",
  "owner_id": "usr_123abc",
  "plan": "pro",
  "members_count": 5,
  "status": "active",
  "created_at": 1702738400000,
  "updated_at": 1702738400000,
  "metadata": {
    "industry": "SaaS",
    "api_quota": 10000
  }
}
```

### Workflows Table

| Attribute | Type | Description |
|-----------|------|-------------|
| workflow_id | String (PK) | Unique workflow identifier (UUID) |
| org_id | String (GSI) | Organization ID |
| name | String | Workflow name |
| description | String | Workflow description |
| version | Number | Workflow version |
| arazzo_spec | Map | Full Arazzo specification JSON |
| status | String | ENUM: draft, published, archived |
| created_by | String | Creator user ID |
| updated_by | String | Last updater user ID |
| created_at | Number | Creation timestamp |
| updated_at | Number | Last update timestamp |
| tags | List | Workflow tags for categorization |
| execution_count | Number | Total number of executions |

```json
{
  "workflow_id": "wf_789ghi",
  "org_id": "org_456def",
  "name": "Customer Onboarding",
  "description": "Automate customer onboarding workflow",
  "version": 2,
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
            "requestUri": "${{globals.api_endpoint}}/customers",
            "method": "POST",
            "requestBody": {}
          }
        ]
      }
    }
  },
  "status": "published",
  "created_by": "usr_123abc",
  "updated_by": "usr_123abc",
  "created_at": 1702738400000,
  "updated_at": 1702738400000,
  "tags": ["onboarding", "customer"],
  "execution_count": 42
}
```

### Executions Table

| Attribute | Type | Description |
|-----------|------|-------------|
| execution_id | String (PK) | Unique execution identifier (UUID) |
| workflow_id | String (GSI) | Associated workflow ID |
| org_id | String (GSI) | Organization ID |
| status | String | ENUM: pending, running, completed, failed, cancelled |
| input_variables | Map | Initial input variables |
| output_variables | Map | Final output variables |
| error_message | String | Error message if failed |
| started_at | Number | Execution start timestamp |
| completed_at | Number | Execution completion timestamp |
| duration_ms | Number | Total execution duration |
| triggered_by | String | User ID or system trigger |
| execution_context | Map | Execution metadata |

```json
{
  "execution_id": "exec_xyz123",
  "workflow_id": "wf_789ghi",
  "org_id": "org_456def",
  "status": "completed",
  "input_variables": {
    "customer_id": "cust_001",
    "email": "customer@example.com"
  },
  "output_variables": {
    "customer_id": "cust_001",
    "onboarded": true,
    "access_token": "token_..."
  },
  "error_message": null,
  "started_at": 1702738400000,
  "completed_at": 1702738405000,
  "duration_ms": 5000,
  "triggered_by": "usr_123abc",
  "execution_context": {
    "retry_count": 0,
    "workflow_version": 2
  }
}
```

### Execution Logs Table

| Attribute | Type | Description |
|-----------|------|-------------|
| execution_id | String (PK) | Execution ID |
| step_number | Number (SK) | Step sequence number |
| step_id | String | Arazzo step ID |
| step_name | String | Step name |
| status | String | ENUM: pending, running, completed, failed |
| request_data | Map | HTTP request details |
| response_data | Map | HTTP response details |
| error_message | String | Step error message |
| started_at | Number | Step start timestamp |
| completed_at | Number | Step completion timestamp |
| duration_ms | Number | Step duration |

```json
{
  "execution_id": "exec_xyz123",
  "step_number": 1,
  "step_id": "step_create_user",
  "step_name": "Create User",
  "status": "completed",
  "request_data": {
    "method": "POST",
    "url": "https://api.example.com/users",
    "headers": {"Content-Type": "application/json"},
    "body": {"email": "customer@example.com"}
  },
  "response_data": {
    "status": 201,
    "body": {"id": "usr_456", "email": "customer@example.com"}
  },
  "error_message": null,
  "started_at": 1702738400000,
  "completed_at": 1702738401000,
  "duration_ms": 1000
}
```

### Workflow Variables Table

| Attribute | Type | Description |
|-----------|------|-------------|
| execution_id | String (PK) | Execution ID |
| variable_name | String (SK) | Variable name |
| variable_value | String | Variable value (JSON stringified) |
| variable_type | String | ENUM: string, number, object, array, boolean |
| scope | String | ENUM: global, step_local |
| updated_at | Number | Last update timestamp |

```json
{
  "execution_id": "exec_xyz123",
  "variable_name": "user_id",
  "variable_value": "usr_456",
  "variable_type": "string",
  "scope": "global",
  "updated_at": 1702738401000
}
```

### Audit Log Table

| Attribute | Type | Description |
|-----------|------|-------------|
| org_id | String (PK) | Organization ID |
| timestamp | Number (SK) | Event timestamp |
| event_type | String | ENUM: workflow_created, workflow_executed, user_added, etc. |
| user_id | String | User who triggered the event |
| resource_id | String | ID of affected resource |
| changes | Map | Details of changes made |
| ip_address | String | Source IP address |

```json
{
  "org_id": "org_456def",
  "timestamp": 1702738400000,
  "event_type": "workflow_executed",
  "user_id": "usr_123abc",
  "resource_id": "wf_789ghi",
  "changes": {
    "execution_id": "exec_xyz123",
    "status": "completed"
  },
  "ip_address": "192.168.1.1"
}
```

## Relationships and Queries

### Common Queries

```sql
-- Get all workflows for an organization
SELECT * FROM Workflows WHERE org_id = 'org_456def'

-- Get execution history for a workflow
SELECT * FROM Executions WHERE workflow_id = 'wf_789ghi'
ORDER BY started_at DESC

-- Get logs for an execution
SELECT * FROM ExecutionLogs WHERE execution_id = 'exec_xyz123'
ORDER BY step_number ASC

-- Get all variables for an execution
SELECT * FROM Variables WHERE execution_id = 'exec_xyz123'

-- Get audit trail for organization
SELECT * FROM AuditLog WHERE org_id = 'org_456def'
ORDER BY timestamp DESC
```

## Indexing Strategy

```mermaid
graph TB
    subgraph "Primary Keys"
        PK1["Users: user_id"]
        PK2["Organizations: org_id"]
        PK3["Workflows: workflow_id"]
        PK4["Executions: execution_id"]
    end

    subgraph "Global Secondary Indexes"
        GSI1["Workflows<br/>GSI: org_id-created_at"]
        GSI2["Executions<br/>GSI: workflow_id-created_at"]
        GSI3["ExecutionLogs<br/>GSI: execution_id"]
        GSI4["Users<br/>GSI: org_id-email"]
    end

    subgraph "Benefits"
        B1["Efficient org lookups"]
        B2["Historical queries"]
        B3["Log retrieval"]
        B4["User searches"]
    end

    GSI1 --> B1
    GSI2 --> B2
    GSI3 --> B3
    GSI4 --> B4

    style PK1 fill:#e3f2fd
    style GSI1 fill:#f3e5f5
    style B1 fill:#c8e6c9
```

## Data Retention & Lifecycle

| Table | Retention Period | Notes |
|-------|------------------|-------|
| Users | Indefinite | Soft delete with status field |
| Organizations | Indefinite | Can be archived |
| Workflows | 1 Year after last access | Archived versions kept longer |
| Executions | 90 Days | Can be configured per org |
| Execution Logs | 30 Days | Aggregated older than 90 days |
| Audit Log | 1 Year | Compliance requirement |
| Workflow Variables | 30 Days | Cleaned up with execution logs |
