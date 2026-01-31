# Success and Failure Actions Feature

## Overview

The workflow editor now supports configurable **successActions** and **failureActions** for each step, allowing users to define what should happen when a step completes successfully or fails.

## Supported Actions

### 1. **Retry** (Recommended for Failure)
Automatically retry a failed step with exponential backoff.
- **Max Attempts**: Maximum number of retry attempts (default: 3)
- **Backoff (ms)**: Delay between retries in milliseconds (default: 1000)

**Example**: Retry HTTP request up to 3 times with 1 second delay between attempts.

### 2. **Pagination** (Recommended for Success)
Automatically paginate through results and process multiple pages.
- **Page Size**: Number of items per page (default: 10)
- **Page Parameter Name**: Query parameter for pagination (default: "page")

**Example**: Process 10 items per page, automatically fetching next pages.

### 3. **Webhook**
Send an HTTP request to a webhook URL when action is triggered.
- **Webhook URL**: Target URL to call
- **Method**: HTTP method (POST, PUT, GET)

**Example**: Send success notification to external system.

### 4. **Continue**
Continue workflow execution (default behavior when no action specified).

### 5. **Stop**
Stop workflow execution immediately.

## Usage

### Adding Success Actions
1. Select a step from the sidebar
2. Scroll to **"On Success Actions"** section
3. Click **"+ Add Action"** (green button)
4. Select action type from dropdown
5. Configure action parameters
6. Click **"Update Step"** to save

### Adding Failure Actions
1. Select a step from the sidebar
2. Scroll to **"On Failure Actions"** section
3. Click **"+ Add Action"** (red button)
4. Select action type from dropdown
5. Configure action parameters
6. Click **"Update Step"** to save

### Deleting Actions
1. Click **"Delete"** button on the specific action card
2. Click **"Update Step"** to save changes

## Examples

### Example 1: HTTP Step with Retry on Failure
```
Step: "Fetch User Data"
- Type: HTTP
- URL: https://api.example.com/users/123

On Failure:
  - Action: Retry
    - Max Attempts: 3
    - Backoff: 1000ms
```

### Example 2: Data Transform Step with Pagination Success
```
Step: "Transform All Results"
- Type: Data Transform
- Mapping: {...}

On Success:
  - Action: Pagination
    - Page Size: 50
    - Page Parameter Name: page
```

### Example 3: HTTP Step with Multiple Actions
```
Step: "Send Email Notification"
- Type: HTTP

On Success:
  - Action: Webhook
    - URL: https://hooks.example.com/success
    - Method: POST

On Failure:
  - Action: Retry (Max 2 attempts)
  - Action: Webhook
    - URL: https://hooks.example.com/failure
    - Method: POST
```

## Data Model

### StepAction Interface
```typescript
interface StepAction {
  actionId: string;  // Unique identifier
  actionType: 'retry' | 'pagination' | 'continue' | 'stop' | 'webhook';
  config: any;  // Configuration specific to action type
  description?: string;  // Optional description
}
```

### Step Structure
```typescript
interface WorkflowStep {
  stepId: string;
  type: string;
  name: string;
  config: any;
  successActions?: StepAction[];  // NEW
  failureActions?: StepAction[];  // NEW
}
```

## Backend Integration

The actions are stored in the Arazzo workflow specification under each step. When executing workflows, the backend will:

1. Execute the step
2. Check for success/failure
3. Execute corresponding actions in order
4. Handle retries with exponential backoff
5. Send webhook notifications if configured
6. Continue or stop workflow as specified

## UI Components

### Action Management UI
- **Action Type Selector**: Dropdown to change action type
- **Action Config Form**: Type-specific configuration fields
- **Delete Button**: Remove action from step
- **Section Headers**: Visual separation of success vs failure actions

### Styling
- Success actions: Green theme
- Failure actions: Red theme
- Action items: White background with light borders
- Form controls: Compact, easy to use

## Limitations & Future Enhancements

### Current Limitations
- Actions are sequential (all success actions run after step succeeds)
- No conditional logic within actions
- Webhook payload is not customizable yet

### Planned Enhancements
- [ ] Conditional action execution based on response
- [ ] Custom webhook payload templates
- [ ] Action ordering and dependencies
- [ ] Timeout configuration for actions
- [ ] Logging and monitoring of action execution
- [ ] Action history and audit trail

## Testing Checklist

- [ ] Add HTTP step with retry on failure
- [ ] Add data transform step with pagination
- [ ] Add multiple actions to single step
- [ ] Delete actions and verify removal
- [ ] Change action types and verify config resets
- [ ] Save workflow and reload to verify persistence
- [ ] Publish workflow with actions
- [ ] Execute workflow and check action execution logs
