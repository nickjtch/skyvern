import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Task, TaskStep, CreateTaskRequest, ListTasksParams } from './types';

// Create a task
export function useCreateTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTaskRequest) => {
      const response = await apiClient.post<Task>('/run/tasks', {
        ...data,
        prompt: data.prompt || data.navigation_goal,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

// Get task by ID
export function useTask(taskId: string | null) {
  return useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const response = await apiClient.get<Task>(`/runs/${taskId}`);
      return response.data;
    },
    enabled: !!taskId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      // Poll while running
      if (status === 'running' || status === 'queued' || status === 'created') {
        return 2000;
      }
      return false;
    },
  });
}

// Get task steps
export function useTaskSteps(taskId: string | null) {
  return useQuery({
    queryKey: ['task', taskId, 'steps'],
    queryFn: async () => {
      const response = await apiClient.get<TaskStep[]>(`/tasks/${taskId}/steps`);
      return response.data;
    },
    enabled: !!taskId,
    refetchInterval: () => {
      // Refetch steps while task is running
      return 3000;
    },
  });
}

// List recent tasks
export function useTasks(params: ListTasksParams = {}) {
  const { page = 1, page_size = 20, ...rest } = params;

  return useQuery({
    queryKey: ['tasks', page, page_size, rest],
    queryFn: async () => {
      const response = await apiClient.get<Task[]>('/tasks', {
        params: { page, page_size, only_standalone_tasks: true, ...rest },
      });
      return response.data;
    },
  });
}

// Cancel a task
export function useCancelTask() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (runId: string) => {
      await apiClient.post(`/runs/${runId}/cancel`);
    },
    onSuccess: (_data, runId) => {
      queryClient.invalidateQueries({ queryKey: ['task', runId] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}
