# Workflow Execution Engine

## Execution Flow

```mermaid
graph TD
    A["User Triggers Workflow<br/>(UI or API)"]
    B["API Validates Input"]
    C{"Valid?"}
    D["Create Execution Record"]
    E["Enqueue Job in BullMQ"]
    F["Return Execution ID to User"]
    G["Worker Picks Up Job"]
    H["Initialize Workflow Context"]
    I["Load Workflow Definition"]
    J["Fetch Initial Variables"]
    K["Iterate Through Steps"]
    L{"Step Type?"}
    M["HTTP Request Step"]
    N["Conditional Step"]
    O["Loop Step"]
    P["Parallel Steps"]
    Q["Update Variables"]
    R["Log Step Result"]
    S{"More Steps?"}
    T["Compile Output"]
    U["Update Execution Status"]
    V["Send Completion Event"]
    W["Error Handler"]
    X["Log Error"]
    Y["Save to DynamoDB"]

    A --> B
    B --> C
    C -->|No| W
    C -->|Yes| D
    D --> E
    E --> F
    E --> G
    G --> H
    H --> I
    I --> J
    J --> K
    K --> L
    L -->|HTTP| M
    L -->|Conditional| N
    L -->|Loop| O
    L -->|Parallel| P
    M --> Q
    N --> Q
    O --> Q
    P --> Q
    Q --> R
    R --> S
    S -->|Yes| K
    S -->|No| T
    T --> U
    U --> V
    U --> Y
    W --> X
    X --> Y

    style A fill:#e3f2fd
    style E fill:#f3e5f5
    style K fill:#fff9c4
    style T fill:#c8e6c9
    style W fill:#ffccbc
```

## Arazzo Specification Processing

```mermaid
graph TB
    ArazzoSpec["Arazzo Specification<br/>(JSON)"]

    subgraph "Parsing Phase"
        Parse["Parse JSON<br/>Validate Schema"]
        ValidateWorkflows["Validate Workflow<br/>Definitions"]
        ValidateSteps["Validate Step<br/>Definitions"]
    end

    subgraph "Compilation Phase"
        BuildGraph["Build Execution<br/>Graph"]
        ResolveRefs["Resolve Step<br/>References"]
        CompileExpr["Compile<br/>Expressions"]
    end

    subgraph "Execution Phase"
        InitContext["Initialize<br/>Execution Context"]
        ExecuteSteps["Execute Steps<br/>in Order"]
        ApplyRetry["Apply Retry<br/>Logic"]
    end

    ArazzoSpec --> Parse
    Parse --> ValidateWorkflows
    ValidateWorkflows --> ValidateSteps
    ValidateSteps --> BuildGraph
    BuildGraph --> ResolveRefs
    ResolveRefs --> CompileExpr
    CompileExpr --> InitContext
    InitContext --> ExecuteSteps
    ExecuteSteps --> ApplyRetry

    style ArazzoSpec fill:#e8f5e9
    style Parse fill:#f0f4ff
    style BuildGraph fill:#f0f4ff
    style ExecuteSteps fill:#fff9c4
```

## Step Execution Types

### HTTP Step

```mermaid
graph TD
    A["HTTP Step"]
    B["Resolve URL Template<br/>${{inputs.param}}"]
    C["Build Request Headers"]
    D["Serialize Request Body"]
    E["Apply Authentication"]
    F["Execute HTTP Request"]
    G{"Success?"}
    H["Parse Response"]
    I["Apply Response Transform"]
    J["Update Variables"]
    K["Retry Logic<br/>Exponential Backoff"]
    L["Error Response"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G -->|Success| H
    G -->|Failure| K
    K -->|Retry| F
    K -->|Max Retries| L
    H --> I
    I --> J

    style B fill:#e1f5fe
    style E fill:#ffe0b2
    style F fill:#fff9c4
    style K fill:#ffccbc
```

### Conditional Step

```mermaid
graph TD
    A["Conditional Step"]
    B["Evaluate Condition<br/>Expression"]
    C{"Condition<br/>True?"}
    D["Execute onTrue<br/>Steps"]
    E["Execute onFalse<br/>Steps"]
    F["Merge Results"]

    A --> B
    B --> C
    C -->|True| D
    C -->|False| E
    D --> F
    E --> F

    style B fill:#f0f4ff
    style C fill:#fff9c4
    style F fill:#c8e6c9
```

### Loop Step

```mermaid
graph TD
    A["Loop Step"]
    B["Get Collection"]
    C["Initialize Counter"]
    D["Get Next Item"]
    E{"More Items?"}
    F["Execute Loop Body"]
    G["Update Counter"]
    H["Save Results<br/>to Array"]
    I["Complete Loop"]

    A --> B
    B --> C
    C --> D
    D --> E
    E -->|Yes| F
    F --> H
    H --> G
    G --> D
    E -->|No| I

    style D fill:#e3f2fd
    style F fill:#fff9c4
    style H fill:#c8e6c9
```

### Parallel Steps

```mermaid
graph TD
    A["Parallel Steps"]
    B["Split Into<br/>Parallel Jobs"]
    C["Job 1"]
    D["Job 2"]
    E["Job N"]
    F["Wait for All<br/>Completions"]
    G["Merge Results"]

    A --> B
    B --> C
    B --> D
    B --> E
    C --> F
    D --> F
    E --> F
    F --> G

    style B fill:#f3e5f5
    style C fill:#fff9c4
    style D fill:#fff9c4
    style E fill:#fff9c4
    style F fill:#c8e6c9
```

## Variable Interpolation

```mermaid
graph TB
    A["Expression: ${{inputs.email}}"]
    B["Detect Expression<br/>Pattern"]
    C["Extract Variable Path"]
    D["Lookup in Context"]
    E["Find Value"]
    F{"Value Exists?"}
    G["Return Value"]
    H["Return Default/<br/>Error"]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F -->|Yes| G
    F -->|No| H

    style A fill:#e8f5e9
    style D fill:#bbdefb
    style F fill:#fff9c4
```

## Error Handling Strategy

```mermaid
graph TD
    A["Step Execution"]
    B{"Error<br/>Occurred?"}
    C["Classify Error<br/>Type"]
    D{"Retryable?"}
    E["Apply Retry<br/>Strategy"]
    F["Increment Retry<br/>Counter"]
    G{"Max Retries<br/>Exceeded?"}
    H["Log Error"]
    I{"Has Error<br/>Handler?"}
    J["Execute Error<br/>Handler"]
    K["Mark Step<br/>as Failed"]
    L{"Stop or<br/>Continue?"}
    M["Stop Execution<br/>Mark Failed"]
    N["Continue to<br/>Next Step"]
    O["Execution<br/>Complete"]

    A --> B
    B -->|No| O
    B -->|Yes| C
    C --> D
    D -->|Yes| E
    E --> F
    F --> G
    G -->|No| E
    G -->|Yes| H
    D -->|No| H
    H --> I
    I -->|Yes| J
    I -->|No| K
    J --> L
    K --> L
    L -->|Stop| M
    L -->|Continue| N
    M --> O
    N --> O

    style C fill:#ffccbc
    style E fill:#ffe0b2
    style H fill:#ffccbc
    style J fill:#c8e6c9
```

## State Management During Execution

```mermaid
graph TB
    subgraph "Context Store"
        Globals["Global<br/>Variables"]
        Inputs["Input<br/>Variables"]
        StepOutputs["Step Output<br/>Variables"]
        SessionData["Session<br/>Data"]
    end

    subgraph "Cache Layer"
        RedisCache["Redis<br/>Cache"]
    end

    subgraph "Persistent Store"
        DynamoDB["DynamoDB<br/>Variables Table"]
    end

    Engine["Workflow<br/>Engine"]

    Engine -->|Read/Write| Globals
    Engine -->|Read| Inputs
    Engine -->|Write| StepOutputs

    Globals -->|Real-time| RedisCache
    Inputs -->|Real-time| RedisCache
    StepOutputs -->|Real-time| RedisCache
    SessionData -->|Real-time| RedisCache

    RedisCache -->|Periodic Sync| DynamoDB
    StepOutputs -->|On Completion| DynamoDB

    style Engine fill:#fff9c4
    style RedisCache fill:#f3e5f5
    style DynamoDB fill:#c8e6c9
```

## Execution Events & Notifications

```mermaid
graph TB
    A["Workflow Execution"]

    B["execution.started"]
    C["step.started"]
    D["step.completed"]
    E["step.failed"]
    F["execution.completed"]
    G["execution.failed"]
    H["execution.cancelled"]

    EventBus["Event Bus<br/>(Redis Pub/Sub)"]

    Webhooks["Webhooks"]
    Email["Email Notifications"]
    Slack["Slack Integration"]
    Analytics["Analytics Pipeline"]

    A --> B
    A --> C
    C --> D
    D --> C
    C --> E
    E --> EventBus
    D --> EventBus
    B --> EventBus
    A --> F
    A --> G
    A --> H
    F --> EventBus
    G --> EventBus
    H --> EventBus

    EventBus --> Webhooks
    EventBus --> Email
    EventBus --> Slack
    EventBus --> Analytics

    style A fill:#e3f2fd
    style B fill:#fff9c4
    style EventBus fill:#f3e5f5
    style Webhooks fill:#c8e6c9
```

## Performance Optimizations

| Optimization | Description | Implementation |
|--------------|-------------|-----------------|
| **Step Parallelization** | Execute independent steps in parallel | BullMQ job branching |
| **Response Caching** | Cache HTTP responses for identical requests | Redis with TTL |
| **Lazy Loading** | Load workflow steps on-demand | Streaming from S3 |
| **Connection Pooling** | Reuse HTTP connections | Node.js HTTP agent |
| **Batch Processing** | Process multiple steps together | BullMQ job batching |
| **Early Termination** | Stop execution on critical errors | Conditional logic |

## Execution Telemetry

```json
{
  "execution_id": "exec_xyz123",
  "workflow_id": "wf_789ghi",
  "org_id": "org_456def",
  "started_at": 1702738420000,
  "completed_at": 1702738425000,
  "total_duration_ms": 5000,
  "steps": [
    {
      "step_id": "step_1",
      "step_name": "Create User",
      "duration_ms": 1000,
      "status": "completed",
      "retries": 0,
      "output_size_bytes": 256
    },
    {
      "step_id": "step_2",
      "step_name": "Send Email",
      "duration_ms": 2000,
      "status": "completed",
      "retries": 1,
      "output_size_bytes": 128
    }
  ],
  "total_steps": 5,
  "total_retries": 1,
  "total_http_requests": 5,
  "total_response_bytes": 5120,
  "memory_used_mb": 45,
  "success": true
}
```

## Retry Strategy

```mermaid
graph TD
    A["Attempt 1"]
    B{"Failed?"}
    C["Wait 1 second"]
    D["Attempt 2"]
    E{"Failed?"}
    F["Wait 2 seconds"]
    G["Attempt 3"]
    H{"Failed?"}
    I["Wait 4 seconds"]
    J["Attempt 4"]
    K{"Failed?"}
    L["Max Retries<br/>Exceeded"]
    M["Success"]

    A --> B
    B -->|Yes| C
    C --> D
    D --> E
    E -->|Yes| F
    F --> G
    G --> H
    H -->|Yes| I
    I --> J
    J --> K
    K -->|Yes| L
    K -->|No| M
    B -->|No| M
    E -->|No| M
    H -->|No| M

    style A fill:#fff9c4
    style D fill:#fff9c4
    style G fill:#fff9c4
    style J fill:#fff9c4
    style L fill:#ffccbc
    style M fill:#c8e6c9
```

## Dead Letter Queue Handling

```mermaid
graph TD
    A["Job Processing"]
    B{"Processing<br/>Success?"}
    C["Mark as Complete"]
    D["Error Encountered"]
    E{"Retryable<br/>Error?"}
    F["Retry Queue"]
    G["Non-Retryable<br/>Error"]
    H["Dead Letter Queue"]
    I["Alert Admin"]
    J["Log Event"]

    A --> B
    B -->|Success| C
    B -->|Error| D
    D --> E
    E -->|Yes| F
    E -->|No| G
    G --> H
    H --> I
    H --> J

    style H fill:#ffccbc
    style I fill:#ffe0b2
    style F fill:#fff9c4
```
