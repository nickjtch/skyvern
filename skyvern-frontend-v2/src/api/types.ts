// Task statuses
export type TaskStatus =
  | 'created'
  | 'queued'
  | 'running'
  | 'completed'
  | 'failed'
  | 'terminated'
  | 'timed_out'
  | 'canceled'
  | 'skipped'
  | 'paused';

// Engine types
export type TaskEngine =
  | 'skyvern-1.0'
  | 'skyvern-2.0'
  | 'openai-cua'
  | 'anthropic-cua';

// Proxy location
export interface GeoTarget {
  country: string;
  subdivision?: string;
  city?: string;
  isISP?: boolean;
}

export type ProxyLocation = null | 'RESIDENTIAL' | GeoTarget;

// Task request
export interface CreateTaskRequest {
  url: string;
  prompt?: string;
  navigation_goal?: string;
  navigation_payload?: Record<string, unknown>;
  data_extraction_goal?: string;
  extracted_information_schema?: Record<string, unknown>;
  max_steps_override?: number;
  max_steps?: number;
  webhook_callback_url?: string;
  webhook_url?: string;
  proxy_location?: ProxyLocation;
  engine?: TaskEngine;
  browser_session_id?: string;
  totp_url?: string;
  totp_identifier?: string;
  data_extraction_schema?: Record<string, unknown>;
}

// Task response
export interface Task {
  task_id: string;
  run_id?: string;
  status: TaskStatus;
  created_at: string;
  modified_at: string;
  navigation_goal?: string;
  prompt?: string;
  url: string;
  extracted_information?: unknown;
  output?: unknown;
  failure_reason?: string;
  app_url?: string;
  run_type?: string;
}

// Task step
export interface TaskStep {
  step_id: string;
  task_id?: string;
  status: string;
  order: number;
  created_at: string;
  output?: {
    actions_and_results?: Array<[unknown, unknown[]]>;
    action_results?: Array<{
      success: boolean;
      data?: unknown;
    }>;
  };
}

// Workflow
export interface Workflow {
  workflow_id: string;
  workflow_permanent_id: string;
  title: string;
  description?: string;
  status: 'published' | 'draft' | 'deleted';
  version: number;
  created_at: string;
  modified_at: string;
}

// Workflow Run
export interface WorkflowRun {
  workflow_run_id: string;
  workflow_permanent_id: string;
  status: TaskStatus;
  parameters?: Record<string, unknown>;
  outputs?: Record<string, unknown>;
  created_at: string;
  modified_at: string;
}

// Credential types
export type CredentialType = 'password' | 'credit_card' | 'secret';

export interface PasswordCredential {
  username: string;
  password: string;
  totp?: string;
  totp_type?: 'authenticator' | 'email' | 'text' | 'none';
}

export interface CreditCardCredential {
  card_number: string;
  card_cvv: string;
  card_exp_month: string;
  card_exp_year: string;
  card_brand?: string;
  card_holder_name?: string;
}

export interface SecretCredential {
  secret_value: string;
  secret_label?: string;
}

export interface CreateCredentialRequest {
  name: string;
  credential_type: CredentialType;
  credential: PasswordCredential | CreditCardCredential | SecretCredential;
}

export interface Credential {
  credential_id: string;
  name: string;
  credential_type: CredentialType;
  credential: {
    username?: string;
    totp_type?: string;
    last_four?: string;
    brand?: string;
    secret_label?: string;
  };
  created_at?: string;
}

// Pagination params
export interface PaginationParams {
  page?: number;
  page_size?: number;
}

// List tasks params
export interface ListTasksParams extends PaginationParams {
  task_status?: TaskStatus[];
  workflow_run_id?: string;
  only_standalone_tasks?: boolean;
  sort?: 'created_at' | 'modified_at';
  order?: 'asc' | 'desc';
}
