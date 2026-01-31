import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Workflow, PaginationParams } from './types';

interface ListWorkflowsParams extends PaginationParams {
  search_key?: string;
  folder_id?: string;
  status?: string[];
  only_workflows?: boolean;
  only_saved_tasks?: boolean;
}

// List workflows
export function useWorkflows(params: ListWorkflowsParams = {}) {
  const { page = 1, page_size = 20, ...rest } = params;

  return useQuery({
    queryKey: ['workflows', page, page_size, rest],
    queryFn: async () => {
      const response = await apiClient.get<Workflow[]>('/workflows', {
        params: { page, page_size, ...rest },
      });
      return response.data;
    },
  });
}

// Get workflow by ID
export function useWorkflow(workflowPermanentId: string | null, version?: number) {
  return useQuery({
    queryKey: ['workflow', workflowPermanentId, version],
    queryFn: async () => {
      const response = await apiClient.get<Workflow>(
        `/workflows/${workflowPermanentId}`,
        {
          params: version ? { version } : undefined,
        }
      );
      return response.data;
    },
    enabled: !!workflowPermanentId,
  });
}
