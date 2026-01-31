# Skyvern API Map

## Base Configuration
- **API URL**: `http://localhost:8000/api/v1` or `http://localhost:8000/v1`
- **WebSocket URL**: `ws://localhost:8000/api/v1`
- **Auth Header**: `X-API-Key` (case-insensitive)
- **Alternative Auth**: `Authorization: Bearer <token>`

## Authentication

API keys are obtained from `https://app.skyvern.com/settings`. The key is passed in the `X-API-Key` header.

```typescript
// Example axios configuration
const client = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': apiKey,
  },
});
```

---

## Core Endpoints

### Tasks (Single Automations)

| Method | Endpoint | Purpose | Request Body | Response |
|--------|----------|---------|--------------|----------|
| POST | `/run/tasks` | Create and run a task | `TaskRunRequest` | `TaskRunResponse` |
| GET | `/runs/{run_id}` | Get run status | - | `RunResponse` |
| GET | `/tasks` | List tasks | Query params | `List<TaskApiResponse>` |
| GET | `/tasks/{task_id}` | Get task details | - | `TaskApiResponse` |
| GET | `/tasks/{task_id}/steps` | Get task steps | - | `List<Step>` |
| POST | `/runs/{run_id}/cancel` | Cancel a running task | - | `null` |

#### Create Task Request
```typescript
interface TaskRunRequest {
  prompt: string;                    // Navigation goal
  url: string;                       // Target website URL
  engine?: 'skyvern-1.0' | 'skyvern-2.0' | 'openai-cua' | 'anthropic-cua';
  webhook_url?: string;              // Callback URL when complete
  proxy_location?: ProxyLocation;    // Proxy settings
  browser_session_id?: string;       // Persistent browser session
  totp_url?: string;                 // 2FA email URL
  totp_identifier?: string;          // Email/phone for 2FA
  data_extraction_schema?: object;   // JSON schema for output
  max_steps?: number;                // Max LLM steps allowed
}
```

#### Task Response
```typescript
interface TaskRunResponse {
  run_id: string;                    // Task ID (tsk_* or tsk_v2_*)
  run_type: 'task_v1' | 'task_v2' | 'openai_cua' | 'anthropic_cua';
  status: TaskStatus;
  output?: object;                   // Extracted information
  failure_reason?: string;
  created_at: string;                // ISO 8601
  modified_at: string;
  app_url?: string;                  // Link to task in UI
}
```

#### List Tasks Query Parameters
```typescript
interface ListTasksParams {
  page?: number;                     // Default: 1
  page_size?: number;                // Default: 10
  task_status?: TaskStatus[];        // Filter by status
  workflow_run_id?: string;          // Filter by workflow
  only_standalone_tasks?: boolean;   // Exclude workflow tasks
  sort?: 'created_at' | 'modified_at';
  order?: 'asc' | 'desc';
}
```

---

### Workflows (Multi-step Automations)

| Method | Endpoint | Purpose | Request Body | Response |
|--------|----------|---------|--------------|----------|
| POST | `/workflows` | Create workflow | `WorkflowRequest` | `Workflow` |
| GET | `/workflows` | List workflows | Query params | `List<Workflow>` |
| GET | `/workflows/{workflow_permanent_id}` | Get workflow | Query: `version` | `Workflow` |
| PUT | `/workflows/{workflow_permanent_id}` | Update workflow | `WorkflowRequest` | `Workflow` |
| POST | `/workflows/{workflow_permanent_id}/delete` | Delete workflow | - | `204` |
| POST | `/run/workflows` | Run workflow | `WorkflowRunRequest` | `WorkflowRunResponse` |
| GET | `/workflows/{id}/runs/{run_id}` | Get workflow run | - | `WorkflowRunStatusApiResponse` |
| GET | `/workflows/{id}/runs/{run_id}/timeline` | Get run timeline | Query params | `List<WorkflowRunTimeline>` |

#### Workflow Response
```typescript
interface Workflow {
  workflow_id: string;
  workflow_permanent_id: string;
  title: string;
  description?: string;
  status: 'published' | 'draft' | 'deleted';
  version: number;
  created_at: string;
  modified_at: string;
}
```

#### Run Workflow Request
```typescript
interface WorkflowRunRequest {
  workflow_permanent_id: string;
  parameters?: Record<string, unknown>;
  webhook_url?: string;
  proxy_location?: ProxyLocation;
  browser_session_id?: string;
}
```

#### Workflow Run Response
```typescript
interface WorkflowRunResponse {
  workflow_run_id: string;           // wr_* format
  workflow_permanent_id: string;
  status: TaskStatus;
  parameters?: Record<string, unknown>;
  outputs?: Record<string, unknown>;
  created_at: string;
  modified_at: string;
}
```

---

### Credentials

| Method | Endpoint | Purpose | Request Body | Response |
|--------|----------|---------|--------------|----------|
| POST | `/credentials` | Create credential | `CreateCredentialRequest` | `CredentialResponse` |
| GET | `/credentials` | List credentials | Query params | `List<CredentialResponse>` |
| GET | `/credentials/{credential_id}` | Get credential | - | `CredentialResponse` |
| POST | `/credentials/{credential_id}/delete` | Delete credential | - | `204` |
| POST | `/credentials/totp` | Send TOTP code | `TOTPCodeCreate` | `TOTPCode` |
| GET | `/credentials/totp` | Get TOTP codes | Query params | `List<TOTPCode>` |

#### Create Credential Request
```typescript
interface CreateCredentialRequest {
  name: string;
  credential_type: 'password' | 'credit_card' | 'secret';
  credential: PasswordCredential | CreditCardCredential | SecretCredential;
}

interface PasswordCredential {
  username: string;
  password: string;
  totp?: string;                     // TOTP secret
  totp_type?: 'authenticator' | 'email' | 'text' | 'none';
}

interface CreditCardCredential {
  card_number: string;
  card_cvv: string;
  card_exp_month: string;
  card_exp_year: string;
  card_brand?: string;
  card_holder_name?: string;
}

interface SecretCredential {
  secret_value: string;
  secret_label?: string;
}
```

#### Credential Response
```typescript
interface CredentialResponse {
  credential_id: string;
  name: string;
  credential_type: 'password' | 'credit_card' | 'secret';
  credential: {
    username?: string;               // Password type
    totp_type?: string;
    last_four?: string;              // Credit card type
    brand?: string;
    secret_label?: string;           // Secret type
  };
}
```

---

## Common Types

### Task Status
```typescript
type TaskStatus =
  | 'created'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'terminated'
  | 'timed_out'
  | 'skipped'
  | 'paused';
```

### Proxy Location
```typescript
type ProxyLocation =
  | null                             // No proxy
  | 'RESIDENTIAL'                    // Legacy proxy
  | GeoTarget;

interface GeoTarget {
  country: string;
  subdivision?: string;
  city?: string;
  isISP?: boolean;
}
```

### Pagination
All list endpoints support pagination:
```typescript
interface PaginationParams {
  page?: number;                     // Default: 1 (minimum: 1)
  page_size?: number;                // Default varies (typically 10-25)
}
```

---

## WebSocket Events

WebSocket connection for real-time updates:

```typescript
// Connect to workflow run updates
const ws = new WebSocket(`ws://localhost:8000/api/v1/workflows/${workflowId}/runs/${runId}/stream`);

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // Handle status updates, step completions, etc.
};
```

---

## Error Responses

Standard HTTP status codes:
- `200` - Success
- `201` - Created
- `204` - No Content
- `400` - Bad Request
- `403` - Forbidden
- `404` - Not Found
- `422` - Validation Error
- `500` - Internal Server Error

Error response format:
```typescript
interface ErrorResponse {
  detail: string;
}
```
